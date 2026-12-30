import type { Build, Category, Cpu, Issue, Motherboard, Part, Ssd } from '@/lib/types';
import {
  USED_CATALOG, USED_CATEGORY_ORDER, type UsedPart,
} from '@/data/usedCatalog';
import { isUsedMatchedPair } from '@/data/usedBoardCpuPairs';

/** 二手装机矩阵列顺序：主板为核心主线 */
export const USED_COLUMNS: Category[] = USED_CATEGORY_ORDER;

/** 二手 CPU 入库硬门槛：基础主频 ≥2.5GHz 且 ≥4 线程（办公 + 轻度 LOL/CF 不卡） */
export const USED_CPU_MIN_BASE_GHZ = 2.5;
export const isUsedDailyReadyCpu = (cpu: Cpu): boolean =>
  (cpu.baseGhz ?? cpu.boostGhz) >= USED_CPU_MIN_BASE_GHZ && cpu.threads >= 4;

export const USED_TITLES: Record<Category, { title: string; subtitle: string }> = {
  motherboard: { title: '二手主板 · 主线', subtitle: '2014 年后 6 大插槽 / 30 个芯片组，选中后 CPU 列按匹配清单刷新' },
  cpu: { title: '适配二手 CPU', subtitle: '仅该板已核对可装的常用 U · 基频 ≥2.5GHz · 办公/LOL/CF 达标' },
  ram: { title: '二手内存', subtitle: 'Non-ECC UDIMM · 按主板代际过滤 · 价格升序' },
  gpu: { title: '二手独显', subtitle: '按接口/机箱限长/电源余量过滤' },
  ssd: { title: '二手硬盘', subtitle: 'SATA 与 M.2 NVMe，按主板接口过滤' },
  psu: { title: '二手电源', subtitle: '品牌拆机，按峰值功耗留余量' },
  cooler: { title: '二手散热', subtitle: '扣具 / 解热能力 / 机箱限高' },
  case: { title: '二手机箱', subtitle: '板型 / 显卡限长 / 散热限高' },
};

const UPSTREAM: Category[] = ['motherboard', 'cpu', 'ram', 'gpu', 'ssd'];
const DOWNSTREAM_CODES = new Set([
  'FORM_FACTOR', 'GPU_TOO_LONG',
  'COOLER_SOCKET', 'COOLER_WEAK', 'COOLER_MARGINAL', 'COOLER_TOO_TALL',
  'PSU_UNDERPOWERED', 'PSU_TIGHT',
]);

export interface UsedCandidate {
  part: UsedPart;
  notes: string[];
}

/** 按 CPU + 显卡峰值功耗估算最低电源额定功率（30% 余量 + 基础开销，最低 300W） */
export function usedRecommendedPsuWattage(build: Build): number {
  const cpuW = build.cpu?.tdpW ?? 65;
  const gpuW = build.gpu?.tdpW ?? 0;
  let raw = (cpuW + gpuW) * 1.3 + 60;
  if ((build.gpu?.tdpW ?? 0) >= 220) raw += 80; // 双 8pin 高功耗卡额外余量
  return Math.max(300, Math.ceil(raw / 50) * 50);
}

export function usedCheckCandidate(category: Category, part: Part | undefined, build: Build): Issue[] {
  const issues: Issue[] = [];
  if (!part) return issues;
  const next: Build = { ...build, [category]: part };
  const cpu = next.cpu as Cpu | undefined;
  const mb = next.motherboard as Motherboard | undefined;
  const gpu = next.gpu as Extract<Part, { category: 'gpu' }> | undefined;
  const ram = next.ram as Extract<Part, { category: 'ram' }> | undefined;
  const ssd = next.ssd as Ssd | undefined;
  const cooler = next.cooler as Extract<Part, { category: 'cooler' }> | undefined;
  const psu = next.psu as Extract<Part, { category: 'psu' }> | undefined;
  const pcCase = next.case as Extract<Part, { category: 'case' }> | undefined;

  // 1. 板 U 匹配清单硬约束
  if (cpu && mb) {
    if (cpu.socket !== mb.socket) {
      issues.push({ level: 'error', code: 'SOCKET_MISMATCH', categories: ['cpu', 'motherboard'],
        message: `插槽不匹配：${cpu.name} 为 ${cpu.socket}，${mb.name} 为 ${mb.socket}` });
    } else if (!mb.supportedGenerations.includes(cpu.generation)) {
      issues.push({ level: 'error', code: 'GEN_UNSUPPORTED', categories: ['cpu', 'motherboard'],
        message: `芯片组/BIOS 不支持：${mb.chipset} 不支持 ${cpu.name}（${cpu.generation}）` });
    } else if (!isUsedMatchedPair(mb.id, cpu.id)) {
      issues.push({ level: 'error', code: 'USED_BOARD_CPU_UNSUPPORTED', categories: ['cpu', 'motherboard'],
        message: `板 U 不在二手匹配清单：${mb.name}（${mb.powerPhase} 供电，≤${mb.maxCpuTdpW ?? '—'}W）与 ${cpu.name}（${cpu.tdpW}W）无法保证点亮或稳定，勿搭配` });
    }
  }

  // 2. 内存代际
  if (ram && mb && ram.memoryType !== mb.memoryType) {
    issues.push({ level: 'error', code: 'RAM_MB_MISMATCH', categories: ['ram', 'motherboard'],
      message: `内存代际不匹配：主板仅支持 ${mb.memoryType}，所选为 ${ram.memoryType}` });
  }
  if (ram && cpu && !cpu.memorySupport.includes(ram.memoryType)) {
    issues.push({ level: 'error', code: 'RAM_CPU_MISMATCH', categories: ['ram', 'cpu'],
      message: `${cpu.name} 不支持 ${ram.memoryType}` });
  }

  // 3. 硬盘接口：老 H81/B85 无 M.2 NVMe 槽
  if (ssd && mb && ssd.interfaceType.startsWith('M.2 NVMe') && (mb.m2Slots ?? 0) === 0) {
    issues.push({ level: 'error', code: 'SSD_NO_M2', categories: ['ssd', 'motherboard'],
      message: `${mb.name} 无 M.2 NVMe 插槽，请改选 SATA 2.5" 固态` });
  }

  // 4. 主板 ↔ 机箱板型
  if (mb && pcCase && !pcCase.supportedFormFactors.includes(mb.formFactor)) {
    issues.push({ level: 'error', code: 'FORM_FACTOR', categories: ['motherboard', 'case'],
      message: `板型不兼容：${pcCase.name} 不支持 ${mb.formFactor} 主板` });
  }

  // 5. 显卡 ↔ 机箱限长
  if (gpu && pcCase && gpu.lengthMm > pcCase.maxGpuLengthMm) {
    issues.push({ level: 'error', code: 'GPU_TOO_LONG', categories: ['gpu', 'case'],
      message: `显卡装不下：${gpu.name} 长 ${gpu.lengthMm}mm，机箱限长 ${pcCase.maxGpuLengthMm}mm` });
  }

  // 6. 散热 ↔ CPU / 机箱
  if (cooler && cpu) {
    if (!cooler.sockets.includes(cpu.socket)) {
      issues.push({ level: 'error', code: 'COOLER_SOCKET', categories: ['cooler', 'cpu'],
        message: `扣具不兼容：${cooler.name} 不支持 ${cpu.socket}` });
    } else if (cooler.tdpRatingW < cpu.tdpW * 0.9) {
      issues.push({ level: 'error', code: 'COOLER_WEAK', categories: ['cooler', 'cpu'],
        message: `散热压不住：${cooler.name} 标称 ${cooler.tdpRatingW}W，${cpu.name} 峰值 ${cpu.tdpW}W` });
    } else if (cooler.tdpRatingW < cpu.tdpW) {
      issues.push({ level: 'warning', code: 'COOLER_MARGINAL', categories: ['cooler', 'cpu'],
        message: `散热余量偏小：${cooler.tdpRatingW}W 对 ${cpu.tdpW}W，长时间满载建议大霜塔` });
    }
  }
  if (cooler && pcCase && cooler.heightMm > pcCase.maxCoolerHeightMm) {
    issues.push({ level: 'error', code: 'COOLER_TOO_TALL', categories: ['cooler', 'case'],
      message: `散热器超高：${cooler.heightMm}mm > 机箱限高 ${pcCase.maxCoolerHeightMm}mm` });
  }

  // 7. 无核显 CPU 必须配独显
  if (cpu && cpu.igpu === null && !gpu) {
    issues.push({ level: 'error', code: 'NO_DISPLAY', categories: ['cpu', 'gpu'],
      message: `${cpu.name} 无内置核显，必须搭配独立显卡才能点亮` });
  }

  // 8. 电源功率
  if (psu && (cpu || gpu)) {
    const need = usedRecommendedPsuWattage(next);
    if (psu.wattage < need) {
      issues.push({ level: 'error', code: 'PSU_UNDERPOWERED', categories: ['psu', 'cpu', 'gpu'],
        message: `电源功率不足：${psu.name} ${psu.wattage}W，当前组合建议 ≥${need}W` });
    } else if (psu.wattage - (cpu?.tdpW ?? 0) - (gpu?.tdpW ?? 0) < 100) {
      issues.push({ level: 'warning', code: 'PSU_TIGHT', categories: ['psu'],
        message: '电源余量偏紧，建议留 100W 以上余量' });
    }
  }

  return issues;
}

export function usedValidateBuild(build: Build): Issue[] {
  const issues: Issue[] = [];
  for (const cat of USED_CATEGORY_ORDER) {
    const p = build[cat];
    if (p) issues.push(...usedCheckCandidate(cat, p, build));
  }
  return issues.filter((item, idx, arr) =>
    arr.findIndex((x) => x.code === item.code && x.level === item.level && x.message === item.message) === idx);
}

/** 某列全部兼容二手候选，严格按成交中位价升序 */
export function usedColumnCandidates(category: Category, build: Build): UsedCandidate[] {
  if (category === 'motherboard') {
    return (USED_CATALOG.motherboard as UsedPart[])
      .map((part) => ({ part, notes: [] as string[] }))
      .sort((a, b) => a.part.price - b.part.price || a.part.name.localeCompare(b.part.name, 'zh'));
  }
  if ((category === 'cpu' || category === 'ram') && !build.motherboard) return [];
  const base: Build = { ...build };
  delete base[category];

  return (USED_CATALOG[category] as UsedPart[])
    .map((part) => {
      const issues = usedCheckCandidate(category, part, base);
      const blocking = issues.some((i) => i.level === 'error' &&
        !(category === 'cpu' && i.code === 'NO_DISPLAY') &&
        !(UPSTREAM.includes(category) && DOWNSTREAM_CODES.has(i.code)));
      const notes = issues
        .filter((i) => i.level === 'warning')
        .filter((i) => !(UPSTREAM.includes(category) && DOWNSTREAM_CODES.has(i.code)))
        .map((i) => i.message);
      return { part, ok: !blocking, notes };
    })
    .filter((x): x is { part: UsedPart; notes: string[]; ok: boolean } => x.ok)
    .sort((a, b) => a.part.price - b.part.price || a.part.name.localeCompare(b.part.name, 'zh'))
    .map(({ part, notes }) => ({ part, notes }));
}

export function usedCpuHasIgpu(build: Build): boolean {
  return build.cpu ? (build.cpu as Cpu).igpu !== null : true;
}

function fillMissing(build: Build): Build {
  let b: Build = { ...build };
  const pick = (cat: Category): void => {
    if (b[cat]) return;
    const first = usedColumnCandidates(cat, b)[0];
    if (first) b = { ...b, [cat]: first.part } as Build;
  };
  pick('cpu');
  if (b.cpu && !(b.cpu as Cpu).igpu) pick('gpu');
  pick('ram');
  pick('ssd');
  pick('psu');
  pick('cooler');
  pick('case');
  return b;
}

const BLAME: Record<string, [Category, Category?]> = {
  SOCKET_MISMATCH: ['motherboard', 'cpu'],
  GEN_UNSUPPORTED: ['motherboard', 'cpu'],
  USED_BOARD_CPU_UNSUPPORTED: ['motherboard', 'cpu'],
  RAM_MB_MISMATCH: ['ram', 'motherboard'],
  RAM_CPU_MISMATCH: ['ram', 'cpu'],
  SSD_NO_M2: ['ssd', 'motherboard'],
  FORM_FACTOR: ['case', 'motherboard'],
  GPU_TOO_LONG: ['case', 'gpu'],
  COOLER_SOCKET: ['cooler', 'cpu'],
  COOLER_WEAK: ['cooler', 'cpu'],
  COOLER_TOO_TALL: ['cooler', 'case'],
  NO_DISPLAY: ['gpu', 'cpu'],
  PSU_UNDERPOWERED: ['psu'],
  PSU_TIGHT: ['psu'],
};

function isResponsible(issues: Issue[], cat: Category, keep?: Category): boolean {
  return issues.some((i) => {
    if (i.level !== 'error') return false;
    const [primary, fallback] = BLAME[i.code] ?? [i.categories[0]];
    if (keep && primary === keep) return fallback === cat;
    return primary === cat;
  });
}

function pruneKeeping(build: Build, keep?: Category): { build: Build; removed: Category[] } {
  let cur: Build = { ...build };
  const removed: Category[] = [];
  for (let pass = 0; pass < 10; pass++) {
    let changed = false;
    for (const cat of USED_CATEGORY_ORDER) {
      if (cat === keep) continue;
      const p = cur[cat];
      if (!p) continue;
      if (isResponsible(usedCheckCandidate(cat, p, cur), cat, keep)) {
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

/** 收敛到一套 0 error 的完整二手配置，补缺按最低成交价 */
export function usedResolveBuild(build: Build, autoFill = true, keep?: Category): Build {
  let b = { ...build };
  for (let i = 0; i < 8; i++) {
    if (autoFill) b = fillMissing(b);
    const { build: pruned, removed } = pruneKeeping(b, keep);
    b = pruned;
    if (autoFill) {
      const before = USED_COLUMNS.filter((c) => b[c]?.id).join(',');
      b = fillMissing(b);
      const after = USED_COLUMNS.filter((c) => b[c]?.id).join(',');
      if (before === after && removed.length === 0) break;
    } else if (removed.length === 0) break;
  }
  return b;
}

export function usedSelectPart(build: Build, category: Category, part: Part | undefined, autoFill = true): Build {
  const next: Build = part ? ({ ...build, [category]: part } as Build) : { ...build };
  if (!part) delete next[category];
  return usedResolveBuild(next, autoFill, part ? category : undefined);
}

export function usedBuildFromMotherboard(mb: Motherboard, autoFill = true): Build {
  return usedResolveBuild({ motherboard: mb }, autoFill, 'motherboard');
}

export function usedTotalPrice(build: Build, overrides: Partial<Record<Category, number>> = {}): number {
  return USED_COLUMNS.reduce((sum, cat) => sum + (overrides[cat] ?? build[cat]?.price ?? 0), 0);
}

export function usedSpecLine(part: Part): string {
  switch (part.category) {
    case 'motherboard': {
      const m = part as Motherboard;
      return `${m.socket} · ${m.chipset} · ${m.memoryType} · ${m.formFactor} · ${m.powerPhase} · ≤${m.maxCpuTdpW ?? '—'}W`;
    }
    case 'cpu': {
      const c = part as Cpu;
      return `${c.cores}核${c.threads}线 · 基频${c.baseGhz ?? c.boostGhz}/睿频${c.boostGhz}GHz · ${c.tdpW}W · ${c.socket}`;
    }
    case 'ram': {
      const r = part as Extract<Part, { category: 'ram' }>;
      return `${r.memoryType} ${r.modules} · ${r.speedMhz} · ${r.cas ? `C${r.cas}` : ''}`;
    }
    case 'gpu': {
      const g = part as Extract<Part, { category: 'gpu' }>;
      return `${g.vramGb}G ${g.vramType} · ${g.tdpW}W · ${g.lengthMm}mm · ${g.powerConnector}`;
    }
    case 'ssd': {
      const s = part as Ssd;
      return `${s.capacityGb >= 1024 ? `${s.capacityGb / 1024}TB` : `${s.capacityGb}GB`} · ${s.interfaceType} · ${s.readMbps}MB/s`;
    }
    case 'psu': {
      const p = part as Extract<Part, { category: 'psu' }>;
      return `${p.wattage}W · ${p.efficiency} · ${p.modular}${p.atx31 ? ' · ATX3.1' : ''}`;
    }
    case 'cooler': {
      const c = part as Extract<Part, { category: 'cooler' }>;
      return `${c.type} · ${c.tdpRatingW}W · ${c.heightMm}mm 高`;
    }
    case 'case': {
      const c = part as Extract<Part, { category: 'case' }>;
      return `${c.supportedFormFactors.join('/')} · 显卡≤${c.maxGpuLengthMm}mm · 散热≤${c.maxCoolerHeightMm}mm`;
    }
  }
}

/** 极限省钱：遍历全部二手主板，返回总价最低的 0 冲突整机 */
export function usedCheapestOverallBuild(): Build {
  let best: Build = {};
  let min = Infinity;
  for (const mb of USED_CATALOG.motherboard as UsedPart<Motherboard>[]) {
    const b = usedBuildFromMotherboard(mb);
    const total = usedTotalPrice(b);
    if (total < min) { min = total; best = b; }
  }
  return best;
}

/** 平台总账对比：每个内存代际的最低价合法整机 */
export function usedPlatformSummary(): { memoryType: string; build: Build; total: number }[] {
  const byMem = new Map<string, { build: Build; total: number }>();
  for (const mb of USED_CATALOG.motherboard as UsedPart<Motherboard>[]) {
    const b = usedBuildFromMotherboard(mb);
    const total = usedTotalPrice(b);
    const key = mb.memoryType;
    const cur = byMem.get(key);
    if (!cur || total < cur.total) byMem.set(key, { build: b, total });
  }
  return ['DDR3', 'DDR4', 'DDR5'].map((memoryType) => ({
    memoryType,
    build: byMem.get(memoryType)!.build,
    total: byMem.get(memoryType)!.total,
  }));
}
