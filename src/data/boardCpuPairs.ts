import type { Cpu, Motherboard } from '@/lib/types';
import { CPUs, Motherboards } from '@/data/catalog';

/**
 * 板 U 匹配清单（本站兼容性的唯一权威依据）
 * ------------------------------------------------------------------
 * 不是按「同插槽」自动推算，而是逐块主板人工核对后列出的真实可装组合：
 *   • 插槽物理匹配
 *   • 芯片组 + BIOS 微码支持该代 CPU（例：B550 不支持 Zen+ 3400G）
 *   • 主板供电能稳定承载该 CPU 满载功耗（避免 H610 带 i9、A620 带 9950X3D 这类能插但压不住的组合）
 *   • 与主板内存代际（DDR4 / DDR5）一致
 * 装机矩阵第 2 列 CPU、主板适配页、兼容校验引擎全部以本清单为准。
 */

export interface BoardCpuPair {
  motherboardId: string;
  cpuId: string;
  note?: string;
}

function group(motherboardId: string, cpuIds: string[], note?: string): BoardCpuPair[] {
  return cpuIds.map((cpuId) => ({ motherboardId, cpuId, ...(note ? { note } : {}) }));
}

export const BOARD_CPU_PAIRS: BoardCpuPair[] = [
  // ============ LGA1700 · DDR4 ============
  // H610 入门供电（≤125W）：仅 14100 / 12400，不收 14400F(148W) 等高功耗 U
  ...group('mb-h610m-s-d4', ['cpu-i3-14100', 'cpu-i5-12400'], 'H610 6+1+1 供电，适配 89~117W 入门 U'),
  ...group('mb-h610m-k-d4', ['cpu-i3-14100', 'cpu-i5-12400'], 'H610 6+1 供电，适配 89~117W 入门 U'),

  // B760 8+1 / 8+1+1（≤180W）：不收 14600KF(181W) 与 14700KF/14900KF(253W)
  ...group('mb-b760m-f-d4', [
    'cpu-i3-14100', 'cpu-i5-12400', 'cpu-i5-12600KF', 'cpu-i5-14400F', 'cpu-i5-14490F',
  ], '8+1 供电，建议 CPU ≤180W'),
  ...group('mb-b760m-maxsun-d4', [
    'cpu-i3-14100', 'cpu-i5-12400', 'cpu-i5-12600KF', 'cpu-i5-14400F', 'cpu-i5-14490F',
  ], '8+1+1 供电，建议 CPU ≤180W'),

  // B760 12+1+1（≤253W）：可上 14600KF，253W 的 i7/i9 仍留给 Z790
  ...group('mb-b760m-a-wifi-d4', [
    'cpu-i3-14100', 'cpu-i5-12400', 'cpu-i5-12600KF', 'cpu-i5-14400F', 'cpu-i5-14490F', 'cpu-i5-14600KF',
  ]),
  ...group('mb-b760m-gaming-d4', [
    'cpu-i3-14100', 'cpu-i5-12400', 'cpu-i5-12600KF', 'cpu-i5-14400F', 'cpu-i5-14490F', 'cpu-i5-14600KF',
  ]),

  // ============ LGA1700 · DDR5 ============
  ...group('mb-b760m-gaming-d5', [
    'cpu-i3-14100', 'cpu-i5-12400', 'cpu-i5-12600KF', 'cpu-i5-14400F', 'cpu-i5-14490F', 'cpu-i5-14600KF',
  ]),
  ...group('mb-z790-carbon', [
    'cpu-i3-14100', 'cpu-i5-12400', 'cpu-i5-12600KF', 'cpu-i5-14400F', 'cpu-i5-14490F',
    'cpu-i5-14600KF', 'cpu-i7-14700KF', 'cpu-i9-14900KF',
  ], '19+1+1 供电；上 14 代 K/KF 请刷最新 Intel Default BIOS'),

  // ============ LGA1851 · DDR5（Core Ultra 200S）============
  ...group('mb-h810m-k-d5', ['cpu-u5-230f'], 'H810 6+1+1 供电，仅适配 Ultra 5 230F'),
  ...group('mb-b860m-gaming', ['cpu-u5-230f', 'cpu-u5-245kf', 'cpu-u7-265kf'], '12+1+1 供电，≤250W'),
  ...group('mb-z890-p-d5', [
    'cpu-u5-230f', 'cpu-u5-245kf', 'cpu-u7-265kf', 'cpu-u7-270k-plus', 'cpu-u9-285k',
  ]),
  ...group('mb-z890-carbon', [
    'cpu-u5-230f', 'cpu-u5-245kf', 'cpu-u7-265kf', 'cpu-u7-270k-plus', 'cpu-u9-285k',
  ]),

  // ============ AM4 · DDR4 ============
  // A520 5+1：可带 3400G(核显)/5500/5600，5700X(105W 8 核) 留给 B550
  ...group('mb-a520m-k', ['cpu-r5-3400g', 'cpu-r5-5500', 'cpu-r5-5600'], 'A520 5+1 供电，适配 65W 档 Zen+ / Zen3'),
  ...group('mb-a520m-a-pro', ['cpu-r5-3400g', 'cpu-r5-5500', 'cpu-r5-5600'], 'A520 5+1 供电，适配 65W 档 Zen+ / Zen3'),
  ...group('mb-b550m-h', ['cpu-r5-5500', 'cpu-r5-5600', 'cpu-r7-5700x'], 'B550 不支持 Zen+ 3400G'),
  ...group('mb-b550m-mortar', ['cpu-r5-5500', 'cpu-r5-5600', 'cpu-r7-5700x']),

  // ============ AM5 · DDR5 ============
  // A620 6+2+1（≤120W）：不收 9800X3D / 9850X3D / 9950X3D
  ...group('mb-a620m-b', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x', 'cpu-r7-7800x3d',
  ], 'A620 不支持 CPU 超频，建议 CPU ≤120W；7800X3D 请先确认 BIOS 版本'),
  // B840 8+2+1（≤160W）：可上 9800X3D，不收 9950X3D(170W)
  ...group('mb-b840m-gaming', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x',
    'cpu-r7-7800x3d', 'cpu-r7-9800x3d',
  ], '8+2+1 供电，建议 CPU ≤160W'),
  // B850 / X870E：AM5 全系可装
  ...group('mb-b850m-force', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x',
    'cpu-r7-7800x3d', 'cpu-r7-9800x3d', 'cpu-r7-9850x3d', 'cpu-r9-9950x3d',
  ]),
  ...group('mb-b850m-gaming', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x',
    'cpu-r7-7800x3d', 'cpu-r7-9800x3d', 'cpu-r7-9850x3d', 'cpu-r9-9950x3d',
  ]),
  ...group('mb-b850m-tuf', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x',
    'cpu-r7-7800x3d', 'cpu-r7-9800x3d', 'cpu-r7-9850x3d', 'cpu-r9-9950x3d',
  ]),
  ...group('mb-b850m-aorus-ice', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x',
    'cpu-r7-7800x3d', 'cpu-r7-9800x3d', 'cpu-r7-9850x3d', 'cpu-r9-9950x3d',
  ]),
  ...group('mb-x870e-carbon', [
    'cpu-r5-7500f', 'cpu-r5-9500f', 'cpu-r5-9600x', 'cpu-r7-9700x',
    'cpu-r7-7800x3d', 'cpu-r7-9800x3d', 'cpu-r7-9850x3d', 'cpu-r9-9950x3d',
  ]),
];

const cpuById = new Map<string, Cpu>(CPUs.map((c) => [c.id, c]));
const mbById = new Map<string, Motherboard>(Motherboards.map((m) => [m.id, m]));

const pairMap = new Map<string, BoardCpuPair>();
for (const row of BOARD_CPU_PAIRS) {
  pairMap.set(`${row.motherboardId}|${row.cpuId}`, row);
}

/** 某块主板已核对可装的 CPU（按价格升序） */
export function matchedCpusForBoard(motherboardId: string): Cpu[] {
  return BOARD_CPU_PAIRS
    .filter((r) => r.motherboardId === motherboardId)
    .map((r) => cpuById.get(r.cpuId))
    .filter((c): c is Cpu => !!c)
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'zh'));
}

/** 某颗 CPU 已核对可装的主板（按价格升序） */
export function matchedBoardsForCpu(cpuId: string): Motherboard[] {
  return BOARD_CPU_PAIRS
    .filter((r) => r.cpuId === cpuId)
    .map((r) => mbById.get(r.motherboardId))
    .filter((m): m is Motherboard => !!m)
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'zh'));
}

/** 该主板 + CPU 是否在已核对匹配清单内 */
export function isMatchedPair(motherboardId: string | undefined, cpuId: string | undefined): boolean {
  if (!motherboardId || !cpuId) return false;
  return pairMap.has(`${motherboardId}|${cpuId}`);
}

/** 获取某组合的核对备注 */
export function pairNote(motherboardId: string, cpuId: string): string | undefined {
  return pairMap.get(`${motherboardId}|${cpuId}`)?.note;
}

/** 按主板分组的匹配清单（用于展示） */
export function groupedPairs(): { motherboard: Motherboard; cpus: { cpu: Cpu; note?: string }[] }[] {
  return Motherboards
    .map((motherboard): { motherboard: Motherboard; cpus: { cpu: Cpu; note?: string }[] } => {
      const cpus: { cpu: Cpu; note?: string }[] = [];
      for (const row of BOARD_CPU_PAIRS) {
        if (row.motherboardId !== motherboard.id) continue;
        const cpu = cpuById.get(row.cpuId);
        if (cpu) cpus.push({ cpu, note: row.note });
      }
      cpus.sort((a, b) => a.cpu.price - b.cpu.price);
      return { motherboard, cpus };
    })
    .filter((g) => g.cpus.length > 0)
    .sort((a, b) => a.motherboard.price - b.motherboard.price);
}
