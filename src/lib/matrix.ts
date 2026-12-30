import type { Build, Category, Cpu, Motherboard, Part, Issue } from '@/lib/types';
import { CATALOG } from '@/data/catalog';
import { CATEGORY_ORDER } from '@/data/catalog';
import { checkCandidate, recommendedPsuWattage, validateBuild } from '@/lib/compatibility';

/**
 * 以主板为核心主线的列顺序：
 * 主板 → CPU（含核显标注）→ 内存 → 独显 → 硬盘 → 电源 → 散热 → 机箱
 */
export const MATRIX_COLUMNS: Category[] = [
  'motherboard', 'cpu', 'ram', 'gpu', 'ssd', 'psu', 'cooler', 'case',
];

export const MATRIX_TITLES: Record<Category, { title: string; subtitle: string }> = {
  motherboard: { title: '主板 · 主线', subtitle: '全部主板可选 · 选中后 CPU 列按匹配清单刷新' },
  cpu: { title: '适配 CPU', subtitle: '仅列出该主板已核对匹配清单内的 CPU，标注核显' },
  ram: { title: '内存', subtitle: '由主板内存代际限定，按套条价格升序' },
  gpu: { title: '独立显卡', subtitle: '按接口与整机功耗/限长筛选' },
  ssd: { title: '固态硬盘', subtitle: 'M.2 NVMe，按主板 M.2 槽位适配' },
  psu: { title: '电源', subtitle: '按 CPU + 显卡峰值功耗留余量' },
  cooler: { title: '散热器', subtitle: '按 CPU 扣具 / 解热能力 / 机箱空间' },
  case: { title: '机箱', subtitle: '按板型 / 显卡限长 / 散热高度与冷排' },
};

/** 上游决策列：过滤时忽略与下游部件（电源/散热/机箱）相关的冲突，下游会自动重配 */
const UPSTREAM: Category[] = ['motherboard', 'cpu', 'ram', 'gpu', 'ssd'];
const DOWNSTREAM_CODES = new Set([
  'FORM_FACTOR', 'GPU_TOO_LONG',
  'COOLER_SOCKET', 'COOLER_WEAK', 'COOLER_MARGINAL', 'COOLER_TOO_TALL', 'RADIATOR_UNSUPPORTED',
  'PSU_UNDERPOWERED', 'PSU_TIGHT', 'PSU_NO_ATX31',
]);

export interface Candidate {
  part: Part;
  notes: string[]; // warning 级别的兼容提醒（降速 / 余量偏紧等）
}

/** 列出某列全部兼容候选，严格按价格从低到高排序 */
export function columnCandidates(category: Category, build: Build): Candidate[] {
  // 主板是主线决策列：始终全量可选，绝不能被当前已选 CPU/内存反向过滤掉跨平台主板
  // 选中新主板后由 resolveBuild 级联替换下游不兼容项
  if (category === 'motherboard') {
    return (CATALOG.motherboard as Part[])
      .map((part) => ({ part, notes: [] as string[] }))
      .sort((a, b) => a.part.price - b.part.price || a.part.name.localeCompare(b.part.name, 'zh'));
  }
  // CPU 与内存由主板决定：未选主板前不提前列出候选，避免误导
  if ((category === 'cpu' || category === 'ram') && !build.motherboard) return [];
  const base: Build = { ...build };
  delete base[category];

  return (CATALOG[category] as Part[])
    .map((part) => {
      const issues = checkCandidate(category, part, base);
      const blocking = issues.filter((i) => i.level === 'error' && !(
        // CPU 列允许无核显型号出现：选中后显卡列会强制补齐独显
        category === 'cpu' && i.code === 'NO_DISPLAY'
      ) && !(
        UPSTREAM.includes(category) && DOWNSTREAM_CODES.has(i.code)
      ));
      const notes = issues
        .filter((i) => i.level === 'warning')
        // 上游列不展示下游的兼容提醒，避免干扰选配
        .filter((i) => !(UPSTREAM.includes(category) && DOWNSTREAM_CODES.has(i.code)))
        .map((i) => i.message);
      return { part, ok: blocking.length === 0, notes };
    })
    .filter((x) => x.ok)
    .sort((a, b) => a.part.price - b.part.price || a.part.name.localeCompare(b.part.name, 'zh'))
    .map(({ part, notes }) => ({ part, notes }));
}

/** CPU 是否带核显（决定显卡列能否选「不配独显」） */
export function cpuHasIgpu(build: Build): boolean {
  return build.cpu ? (build.cpu as Cpu).igpu !== null : true;
}

/** 补全尚未选择的必填项；无核显 CPU 自动补最便宜独显，有核显 CPU 默认不配独显 */
function fillMissing(build: Build): Build {
  let b: Build = { ...build };
  const pick = (cat: Category): void => {
    if (b[cat]) return;
    const first = columnCandidates(cat, b)[0];
    if (first) b = { ...b, [cat]: first.part } as Build;
  };
  pick('cpu');
  // 无核显 CPU 必须在补电源/散热之前补独显，避免 prune 误删 CPU
  if (b.cpu && !(b.cpu as Cpu).igpu) pick('gpu');
  pick('ram');
  pick('ssd');
  pick('psu');
  pick('cooler');
  pick('case');
  return b;
}

/** 每条冲突码的 [第一责任分类, 冲突另一方]；用于精准剔除，不让无关配件背锅 */
const BLAME: Record<string, [Category, Category?]> = {
  SOCKET_MISMATCH: ['motherboard', 'cpu'],
  GEN_UNSUPPORTED: ['motherboard', 'cpu'],
  BOARD_CPU_UNSUPPORTED: ['motherboard', 'cpu'],
  RAM_MB_MISMATCH: ['ram', 'motherboard'],
  RAM_CPU_MISMATCH: ['ram', 'cpu'],
  FORM_FACTOR: ['case', 'motherboard'],
  GPU_TOO_LONG: ['case', 'gpu'],
  COOLER_SOCKET: ['cooler', 'cpu'],
  COOLER_WEAK: ['cooler', 'cpu'],
  COOLER_TOO_TALL: ['cooler', 'case'],
  RADIATOR_UNSUPPORTED: ['cooler', 'case'],
  NO_DISPLAY: ['gpu', 'cpu'],
  PSU_UNDERPOWERED: ['psu'],
  PSU_TIGHT: ['psu'],
  PSU_NO_ATX31: ['psu'],
};

function isResponsible(issues: ReturnType<typeof checkCandidate>, cat: Category, keep?: Category): boolean {
  return issues.some((i) => {
    if (i.level !== 'error') return false;
    const [primary, fallback] = BLAME[i.code] ?? [i.categories[0]];
    // 保护刚选中的项：当 primary 就是 keep 时，改删冲突另一方 fallback
    if (keep && primary === keep) return fallback === cat;
    return primary === cat;
  });
}

/**
 * 剔除与「用户刚选中的配件」冲突的其他项，保证刚选中的项优先级最高
 * （例如换到 DDR4 主板时删旧 DDR5 内存；换 RTX 5080 时升电源而不是删显卡）
 */
function pruneKeeping(build: Build, keep?: Category): { build: Build; removed: Category[] } {
  let cur: Build = { ...build };
  const removed: Category[] = [];
  for (let pass = 0; pass < 10; pass++) {
    let changed = false;
    for (const cat of CATEGORY_ORDER) {
      if (cat === keep) continue;
      const p = cur[cat];
      if (!p) continue;
      if (isResponsible(checkCandidate(cat, p, cur), cat, keep)) {
        const next = { ...cur };
        delete next[cat];
        cur = next;
        removed.push(cat);
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }
  return { build: cur, removed };
}

/** 反复「剔除冲突 → 自动补齐最低价兼容项」直至收敛，保证返回一套 0 error 组合 */
export function resolveBuild(build: Build, autoFill = true, keep?: Category): Build {
  let b = { ...build };
  for (let i = 0; i < 8; i++) {
    if (autoFill) b = fillMissing(b);
    const { build: pruned, removed } = pruneKeeping(b, keep);
    b = pruned;
    if (autoFill) {
      const before = MATRIX_COLUMNS.filter((c) => b[c]?.id).join(',');
      b = fillMissing(b);
      const after = MATRIX_COLUMNS.filter((c) => b[c]?.id).join(',');
      if (before === after && removed.length === 0) break;
    } else if (removed.length === 0) {
      break;
    }
  }
  return b;
}

/** 选择/更换某列配件；主板变更会级联剔除不再兼容的已选项并补齐最低价兼容项 */
export function selectMatrixPart(build: Build, category: Category, part: Part | undefined, autoFill = true): Build {
  const next: Build = part ? ({ ...build, [category]: part } as Build) : { ...build };
  if (!part) delete next[category];
  return resolveBuild(next, autoFill, part ? category : undefined);
}

/** 以某块主板为起点生成一套最低价完整兼容配置 */
export function buildFromMotherboard(mb: Motherboard, autoFill = true): Build {
  return resolveBuild({ motherboard: mb }, autoFill, 'motherboard');
}

export type PriceOverrides = Partial<Record<Category, number>>;

export function effectivePrice(category: Category, build: Build, overrides: PriceOverrides = {}): number {
  return overrides[category] ?? build[category]?.price ?? 0;
}

export function matrixTotal(build: Build, overrides: PriceOverrides = {}): number {
  return MATRIX_COLUMNS.reduce((sum, cat) => sum + effectivePrice(cat, build, overrides), 0);
}

export function matrixIssues(build: Build): Issue[] {
  return validateBuild(build);
}

export function neededPsuWattage(build: Build): number {
  return recommendedPsuWattage(build);
}

/** 卡片一行规格摘要 */
export function partSpecLine(part: Part): string {
  switch (part.category) {
    case 'motherboard': {
      const m = part as Motherboard;
      return `${m.socket} · ${m.chipset} · ${m.memoryType} · ${m.formFactor} · ${m.m2Slots}×M.2 · CPU≤${m.maxCpuTdpW ?? '—'}W`;
    }
    case 'cpu': {
      const c = part as Cpu;
      return `${c.cores}核${c.threads}线 · ${c.boostGhz}GHz · ${c.tdpW}W · ${c.socket}`;
    }
    case 'ram': {
      const r = part as Extract<Part, { category: 'ram' }>;
      return `${r.memoryType} ${r.speedMhz} · ${r.modules} · C${r.cas}`;
    }
    case 'gpu': {
      const g = part as Extract<Part, { category: 'gpu' }>;
      return `${g.vramGb}G ${g.vramType} · ${g.tdpW}W · ${g.lengthMm}mm · ${g.powerConnector}`;
    }
    case 'ssd': {
      const s = part as Extract<Part, { category: 'ssd' }>;
      return `${s.capacityGb >= 1024 ? `${s.capacityGb / 1024}TB` : `${s.capacityGb}GB`} · ${s.interfaceType} · ${s.readMbps}MB/s`;
    }
    case 'psu': {
      const p = part as Extract<Part, { category: 'psu' }>;
      return `${p.wattage}W · ${p.efficiency} · ${p.modular}${p.atx31 ? ' · ATX3.1' : ''}`;
    }
    case 'cooler': {
      const c = part as Extract<Part, { category: 'cooler' }>;
      return `${c.type} · ${c.tdpRatingW}W · ${c.type === '风冷' ? `${c.heightMm}mm 高` : `${c.radiatorMm} 冷排`}`;
    }
    case 'case': {
      const c = part as Extract<Part, { category: 'case' }>;
      return `${c.supportedFormFactors.join('/')} · 显卡≤${c.maxGpuLengthMm}mm · 散热≤${c.maxCoolerHeightMm}mm`;
    }
  }
}
