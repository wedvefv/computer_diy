import type { Build, Category, Issue, Cpu, Motherboard, Gpu, Ram, Cooler, Psus, PcCase } from '@/lib/types';
import { CATEGORY_ORDER } from '@/data/catalog';
import { isMatchedPair, matchedBoardsForCpu, matchedCpusForBoard } from '@/data/boardCpuPairs';

export function totalPrice(build: Build): number {
  return CATEGORY_ORDER.reduce((sum, cat) => sum + (build[cat]?.price ?? 0), 0);
}

/** 按 CPU + 显卡峰值功耗估算最低电源额定功率（含 30% 余量与基础平台开销） */
export function recommendedPsuWattage(build: Build): number {
  const cpuW = build.cpu?.tdpW ?? 65;
  const gpuW = build.gpu?.tdpW ?? 0;
  const raw = (cpuW + gpuW) * 1.3 + 80;
  return Math.max(450, Math.ceil(raw / 50) * 50);
}

/** 校验某个候选配件与「当前配置中其余已选配件」的组合 */
export function checkCandidate(category: Category, part: Build[Category], build: Build): Issue[] {
  const issues: Issue[] = [];
  if (!part) return issues;
  const next: Build = { ...build, [category]: part };

  const cpu = next.cpu as Cpu | undefined;
  const mb = next.motherboard as Motherboard | undefined;
  const gpu = next.gpu as Gpu | undefined;
  const ram = next.ram as Ram | undefined;
  const cooler = next.cooler as Cooler | undefined;
  const psu = next.psu as Psus | undefined;
  const pcCase = next.case as PcCase | undefined;

  // 1. CPU ↔ 主板：以「板 U 匹配清单」为唯一权威依据（插槽 + 芯片组/BIOS + 供电已逐项核对）
  if (cpu && mb) {
    if (cpu.socket !== mb.socket) {
      issues.push({
        level: 'error', code: 'SOCKET_MISMATCH', categories: ['cpu', 'motherboard'],
        message: `插槽不匹配：${cpu.name} 为 ${cpu.socket}，${mb.name} 为 ${mb.socket}`,
      });
    } else if (!mb.supportedGenerations.includes(cpu.generation)) {
      issues.push({
        level: 'error', code: 'GEN_UNSUPPORTED', categories: ['cpu', 'motherboard'],
        message: `芯片组不支持：${mb.chipset} 不支持 ${cpu.name}（${cpu.generation}）`,
      });
    } else if (!isMatchedPair(mb.id, cpu.id)) {
      issues.push({
        level: 'error', code: 'BOARD_CPU_UNSUPPORTED', categories: ['cpu', 'motherboard'],
        message: `板 U 不在已核对匹配清单：${mb.brand} ${mb.name}（${mb.chipset} · ${mb.powerPhase} 供电，建议 ≤${mb.maxCpuTdpW ?? '—'}W）与 ${cpu.name}（${cpu.tdpW}W）组合无法保证点亮/稳定，请勿搭配`,
      });
    } else if (mb.maxCpuTdpW && cpu.tdpW > mb.maxCpuTdpW) {
      issues.push({
        level: 'warning', code: 'MB_VRM_WEAK', categories: ['cpu', 'motherboard'],
        message: `供电余量不足：${mb.brand} ${mb.chipset}（${mb.powerPhase} 供电）建议 CPU 满载 ≤${mb.maxCpuTdpW}W，${cpu.name} 峰值 ${cpu.tdpW}W`,
      });
    }
  }

  // 2. 内存 ↔ 主板 / CPU
  if (ram && mb && ram.memoryType !== mb.memoryType) {
    issues.push({
      level: 'error', code: 'RAM_MB_MISMATCH', categories: ['ram', 'motherboard'],
      message: `内存代际不匹配：主板仅支持 ${mb.memoryType}，所选为 ${ram.memoryType}`,
    });
  }
  if (ram && cpu && !cpu.memorySupport.includes(ram.memoryType)) {
    issues.push({
      level: 'error', code: 'RAM_CPU_MISMATCH', categories: ['ram', 'cpu'],
      message: `${cpu.name} 不支持 ${ram.memoryType}`,
    });
  }

  // 3. 主板 ↔ 机箱板型
  if (mb && pcCase && !pcCase.supportedFormFactors.includes(mb.formFactor)) {
    issues.push({
      level: 'error', code: 'FORM_FACTOR', categories: ['motherboard', 'case'],
      message: `板型不兼容：${pcCase.name} 不支持 ${mb.formFactor} 主板`,
    });
  }

  // 4. 显卡 ↔ 机箱限长
  if (gpu && pcCase && gpu.lengthMm > pcCase.maxGpuLengthMm) {
    issues.push({
      level: 'error', code: 'GPU_TOO_LONG', categories: ['gpu', 'case'],
      message: `显卡装不下：${gpu.name} 长 ${gpu.lengthMm}mm，机箱限长 ${pcCase.maxGpuLengthMm}mm`,
    });
  }

  // 5. 散热 ↔ CPU 插槽 / 功耗 / 机箱
  if (cooler && cpu) {
    if (!cooler.sockets.includes(cpu.socket)) {
      issues.push({
        level: 'error', code: 'COOLER_SOCKET', categories: ['cooler', 'cpu'],
        message: `扣具不兼容：${cooler.name} 不支持 ${cpu.socket}`,
      });
    } else if (cooler.tdpRatingW < cpu.tdpW * 0.9) {
      issues.push({
        level: 'error', code: 'COOLER_WEAK', categories: ['cooler', 'cpu'],
        message: `散热压不住：${cooler.name} 标称 ${cooler.tdpRatingW}W，${cpu.name} 峰值 ${cpu.tdpW}W`,
      });
    } else if (cooler.tdpRatingW < cpu.tdpW) {
      issues.push({
        level: 'warning', code: 'COOLER_MARGINAL', categories: ['cooler', 'cpu'],
        message: `散热余量偏小：${cooler.tdpRatingW}W 对 ${cpu.tdpW}W，长时间满载建议升级双塔/水冷`,
      });
    }
  }
  if (cooler && pcCase) {
    if (cooler.type === '风冷' && cooler.heightMm > pcCase.maxCoolerHeightMm) {
      issues.push({
        level: 'error', code: 'COOLER_TOO_TALL', categories: ['cooler', 'case'],
        message: `散热器超高：${cooler.heightMm}mm > 机箱限高 ${pcCase.maxCoolerHeightMm}mm`,
      });
    }
    if (cooler.type === '一体式水冷' && cooler.radiatorMm && !pcCase.radiatorSupportMm.includes(cooler.radiatorMm)) {
      issues.push({
        level: 'error', code: 'RADIATOR_UNSUPPORTED', categories: ['cooler', 'case'],
        message: `冷排装不下：${pcCase.name} 不支持 ${cooler.radiatorMm} 冷排`,
      });
    }
  }

  // 6. 点亮校验：无核显 CPU 必须有独显
  if (cpu && cpu.igpu === null && !gpu) {
    issues.push({
      level: 'error', code: 'NO_DISPLAY', categories: ['cpu', 'gpu'],
      message: `${cpu.name} 无内置核显，必须搭配独立显卡才能点亮`,
    });
  }

  // 7. 电源功率与供电接口
  if (psu && (cpu || gpu)) {
    const need = recommendedPsuWattage(next);
    if (psu.wattage < need) {
      issues.push({
        level: 'error', code: 'PSU_UNDERPOWERED', categories: ['psu', 'cpu', 'gpu'],
        message: `电源功率不足：${psu.name} ${psu.wattage}W，当前组合建议 ≥${need}W`,
      });
    } else if (psu.wattage - (cpu?.tdpW ?? 0) - (gpu?.tdpW ?? 0) < 100) {
      issues.push({
        level: 'warning', code: 'PSU_TIGHT', categories: ['psu'],
        message: '电源余量偏紧，建议留 100W 以上余量应对瞬时功耗',
      });
    }
    if (gpu?.powerConnector === '12V-2x6' && !psu.atx31) {
      issues.push({
        level: 'warning', code: 'PSU_NO_ATX31', categories: ['psu', 'gpu'],
        message: `${gpu.name} 使用 12V-2x6 供电，建议选择 ATX 3.1 原生电源`,
      });
    }
  }

  return issues;
}

/** 全量配置校验 */
export function validateBuild(build: Build): Issue[] {
  const issues: Issue[] = [];
  for (const cat of CATEGORY_ORDER) {
    const part = build[cat];
    if (part) issues.push(...checkCandidate(cat, part, build));
  }
  // 去重（同一 code + message 会被双向检查到两次）
  return issues.filter((item, idx, arr) =>
    arr.findIndex((x) => x.code === item.code && x.level === item.level && x.message === item.message) === idx
  );
}

/**
 * 切换某个配件后自动剔除不再兼容的已选项，保证工作区始终是一套可装机组合。
 * 返回剔除的分类列表，供 UI 给出提示。
 */
export function pruneIncompatible(build: Build): { build: Build; removed: Category[] } {
  let current: Build = { ...build };
  const removed: Category[] = [];
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 10) {
    changed = false;
    for (const cat of CATEGORY_ORDER) {
      const part = current[cat];
      if (!part) continue;
      const blocking = checkCandidate(cat, part, current).some((i) => i.level === 'error');
      if (blocking) {
        const { [cat]: _drop, ...rest } = current;
        current = rest;
        removed.push(cat);
        changed = true;
        break;
      }
    }
  }
  return { build: current, removed };
}

/** 给某 CPU 列出已核对兼容的主板（以板 U 匹配清单为准） */
export function motherboardsForCpu(cpu: Cpu, _all?: Motherboard[]): Motherboard[] {
  return matchedBoardsForCpu(cpu.id);
}

/** 给某主板列出已核对兼容的 CPU（以板 U 匹配清单为准） */
export function cpusForMotherboard(mb: Motherboard, _all?: Cpu[]): Cpu[] {
  return matchedCpusForBoard(mb.id);
}

export function hasError(issues: Issue[]): boolean {
  return issues.some((i) => i.level === 'error');
}
