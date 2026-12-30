import type { Cpu, Motherboard } from '@/lib/types';
import { USED_CPUS, USED_BOARDS, type UsedPart } from '@/data/usedCatalog';

/**
 * 二手主板 × CPU 已核对匹配清单（唯一板 U 权威依据，逐板列出）
 * 核对维度：插槽 + 芯片组/BIOS 微码 + 供电上限 + 内存代际 + 正规零售型号。
 * 不在清单内的组合一律判硬错误，避免出现「插得上点不亮 / 压不住降频」。
 * 注：魔改 BIOS 板（如刷 BIOS 上 8/9 代的 B250、上 E3 的 X99）一律不收。
 */
export interface UsedPair {
  motherboardId: string;
  cpuId: string;
  note?: string;
}

const L1150 = ['u-cpu-i3-4150', 'u-cpu-i5-4590', 'u-cpu-i7-4790k'];
const L1151_67 = [
  'u-cpu-i3-6100', 'u-cpu-i5-6500', 'u-cpu-i5-7500',
  'u-cpu-i7-6700', 'u-cpu-i7-7700',
];
const L1151_89 = [
  'u-cpu-i3-8100', 'u-cpu-i3-9100f', 'u-cpu-i5-8400', 'u-cpu-i5-8500',
  'u-cpu-i5-9400f', 'u-cpu-i7-8700', 'u-cpu-i7-9700',
];
const L1200_10 = [
  'u-cpu-i3-10100f', 'u-cpu-i3-10100', 'u-cpu-i5-10400f',
  'u-cpu-i5-10400', 'u-cpu-i7-10700f',
];
const L1200_11 = [...L1200_10, 'u-cpu-i5-11400f'];
const L1700_LOW = ['u-cpu-i3-12100f', 'u-cpu-i5-12400', 'u-cpu-i5-12400f', 'u-cpu-i3-14100f'];
const L1700_1213 = ['u-cpu-i3-12100f', 'u-cpu-i5-12400', 'u-cpu-i5-12400f', 'u-cpu-i5-13490f', 'u-cpu-i5-12600kf'];
const L1700_ALL = [...L1700_1213, 'u-cpu-i5-14400f'];
const AM4_APU = ['u-cpu-r3-2200g', 'u-cpu-r3-3200g', 'u-cpu-r5-5600g'];
const AM4_LOW = ['u-cpu-r5-1600', 'u-cpu-r5-2600', 'u-cpu-r5-4500', 'u-cpu-r5-3600'];
const AM4_MID = [...AM4_LOW, 'u-cpu-r5-3600x', 'u-cpu-r5-5500', 'u-cpu-r5-5600'];
const AM4_ALL = [...AM4_APU, ...AM4_MID, 'u-cpu-r7-5700x'];
const AM4_ZEN23 = [
  'u-cpu-r5-4500', 'u-cpu-r5-3600', 'u-cpu-r5-3600x',
  'u-cpu-r5-5500', 'u-cpu-r5-5600', 'u-cpu-r5-5600g', 'u-cpu-r7-5700x',
];
const AM5_ALL = [
  'u-cpu-r5-pro-7645', 'u-cpu-r5-7500f', 'u-cpu-r5-9500f', 'u-cpu-r7-pro-7745',
];

/** 逐板显式清单：key = 主板 ID，value = 已核对可装 CPU ID + 核对备注 */
export const BOARD_CPU_MAP: Record<string, { cpus: string[]; note?: string }> = {
  // ---- LGA1150 · DDR3 ----
  'u-mb-h81m': { cpus: ['u-cpu-i3-4150', 'u-cpu-i5-4590'], note: 'H81 3+1 相供电 ≤85W；i7-4790K 已排除' },
  'u-mb-b85m-hdv': { cpus: L1150, note: 'B85 4 代全系原生支持，3+1 相 ≤90W' },
  'u-mb-b85m-d3h': { cpus: L1150, note: 'B85 原生支持 4 代全系，4+2 相' },
  'u-mb-h97m-pro4': { cpus: L1150, note: 'H97 原生支持 4 代全系；M.2 多为 NGFF/SATA 协议' },
  'u-mb-z97-a': { cpus: L1150, note: 'Z97 4+2 相 ≤110W，可稳带 4790K' },
  'u-mb-b85m-itx': { cpus: L1150, note: '工包 B85 ITX，4+1 相可压 88W 内' },

  // ---- LGA1151 · 6/7 代 · DDR4 ----
  'u-mb-h110m': { cpus: L1151_67, note: 'H110 原生 6 代，上 7 代需 BIOS 已更新；仅 65W 档' },
  'u-mb-b150m': { cpus: L1151_67, note: 'B150 6/7 代 65W 档；7 代需 BIOS 支持' },
  'u-mb-b250m': { cpus: L1151_67, note: '原生仅 6/7 代；刷魔改 BIOS 上 8/9 代的板已排除' },
  'u-mb-h170m': { cpus: L1151_67, note: 'H170 6/7 代全系 65W 档' },

  // ---- LGA1151 · 8/9 代 · DDR4（仅 300 系）----
  'u-mb-h310m-k': { cpus: L1151_89, note: 'H310 4 相 ≤95W，全系 65W 可带；无 M.2 仅 SATA' },
  'u-mb-b365m': { cpus: L1151_89, note: 'B365 原生 8/9 代，避开联想非标供电板' },
  'u-mb-b360m-mortar': { cpus: L1151_89, note: 'B360M 迫击炮 7 相 ≤125W，8/9 代全系稳带' },
  'u-mb-z390m': { cpus: L1151_89, note: 'Z390M 8+2 相 ≤150W，8/9 代全系' },

  // ---- LGA1200 · 10/11 代 · DDR4 ----
  'u-mb-h410m': { cpus: L1200_10, note: 'H410 仅支持 10 代，不支持 11 代 11400F' },
  'u-mb-h510m': { cpus: L1200_11, note: 'H510 10/11 代均可，仅 65W 档' },
  'u-mb-b460m-blast': { cpus: L1200_10, note: 'B460 仅支持 10 代；11 代需 B560/H510' },
  'u-mb-b560m-mortar': { cpus: L1200_11, note: 'B560M 迫击炮 12+2+1，10/11 代通吃' },
  'u-mb-z590-a': { cpus: L1200_11, note: 'Z590 12+2 相，10/11 代全系' },

  // ---- LGA1700 · DDR4 ----
  'u-mb-h610m': { cpus: L1700_LOW, note: '6+1 相 ≤125W；13490F/14400F/12600KF（≥148W）已排除' },
  'u-mb-b660m-tuf-d4': { cpus: L1700_1213, note: 'B660 原生 12/13 代，10+1 相 ≤180W；14 代已排除' },
  'u-mb-b760m-k-d4': { cpus: L1700_LOW, note: '6+1 相 ≤125W；高功耗 10 核已排除' },
  'u-mb-b760m-a-d4': { cpus: L1700_ALL, note: '12+1+1 供电 ≤180W；13/14 代需确认 BIOS ≥0x12B' },
  'u-mb-z690a-d4': { cpus: L1700_ALL, note: '14+1+1 供电 ≤250W；13/14 代需更新 BIOS' },

  // ---- LGA1700 · DDR5 ----
  'u-mb-b760m-x-d5': { cpus: L1700_LOW, note: '6+1 相单 8pin ≤125W；12600KF 必降频已排除' },
  'u-mb-b760m-t-d5': { cpus: L1700_LOW, note: '约 6 相 ≤125W；另有网吧封码风险，下单前问清' },
  'u-mb-b660m-d5': { cpus: ['u-cpu-i3-12100f', 'u-cpu-i5-12400', 'u-cpu-i5-12400f'],
    note: 'B660 6+1 相 ≤125W，原生 12/13 代；仅配 65~117W 档' },
  'u-mb-b760-a-d5': { cpus: L1700_ALL, note: '12+1+1 带马甲，可压 180W 内' },
  'u-mb-b760m-aorus-d5': { cpus: L1700_ALL, note: '小雕 12+1+1 带马甲，可压 180W 内' },
  'u-mb-z690a-d5': { cpus: L1700_ALL, note: '14+1+1 供电 ≤250W；13/14 代需更新 BIOS' },
  'u-mb-z790-p-d5': { cpus: L1700_ALL, note: '12+1 相 ≤220W；13/14 代需 BIOS ≥0x12B' },

  // ---- AM4 · DDR4 ----
  'u-mb-a320m': { cpus: AM4_LOW, note: 'A320 3+1 相 ≤95W，不支持 Zen3（5600/5600G 已排除）' },
  'u-mb-b350m': { cpus: [...AM4_MID, 'u-cpu-r5-5600g'], note: '上 Zen2/Zen3 必须刷 New BIOS；5700X 105W 供电余量小已排除' },
  'u-mb-b350m-mortar': { cpus: [...AM4_ALL], note: 'B350M 迫击炮 4+2 相 ≤110W；Zen3 需刷 New BIOS' },
  'u-mb-b450m-hdv': { cpus: [...AM4_MID, 'u-cpu-r5-5600g'], note: 'B450M HDV 3+2 相 ≤95W；5700X 已排除' },
  'u-mb-b450m-mortar': { cpus: [...AM4_ALL], note: 'B450M 迫击炮 6+2+1 ≤110W；上 Zen3 需刷 New BIOS' },
  'u-mb-b450m-tuf': { cpus: [...AM4_ALL], note: '华硕重炮手 4+2 相 ≤125W；刷最新 BIOS 可上 5000 系' },
  'u-mb-x470f': { cpus: [...AM4_ALL], note: 'X470 8+2 相 ≤140W；上 Zen3 需刷 New BIOS' },
  'u-mb-b550m-tuf': { cpus: AM4_ZEN23, note: 'B550 原生仅支持 Zen2/Zen3；不支持 Zen1/Zen+ APU' },
  'u-mb-b550m-mortar': { cpus: AM4_ZEN23, note: 'B550M 迫击炮 10+2 相；早期 BIOS 可能不认 5000 系' },
  'u-mb-x570p': { cpus: AM4_ZEN23, note: 'X570-P 8+2 相；注意 2rx8 双 Rank 内存兼容' },

  // ---- AM5 · DDR5 ----
  'u-mb-a620m': { cpus: AM5_ALL, note: 'A620M 6+2+1 相；所收 AM5 CPU 均 ≤88W，供电稳妥' },
  'u-mb-b650m-d5': { cpus: AM5_ALL, note: 'B650M 10+2+1；Zen5（9500F）需较新 BIOS' },
  'u-mb-b650m-mortar': { cpus: AM5_ALL, note: 'B650M 迫击炮 12+2+1；Zen5 需较新 BIOS' },
};

export const USED_BOARD_CPU_PAIRS: UsedPair[] = Object.entries(BOARD_CPU_MAP).flatMap(
  ([motherboardId, entry]) => entry.cpus.map((cpuId) => ({ motherboardId, cpuId, note: entry.note })),
);

const boardMap = new Map<string, UsedPart<Motherboard>>(USED_BOARDS.map((b) => [b.id, b]));
const cpuMap = new Map<string, UsedPart<Cpu>>(USED_CPUS.map((c) => [c.id, c]));

export const usedMatchedCpusForBoard = (boardId: string): UsedPart<Cpu>[] =>
  USED_BOARD_CPU_PAIRS.filter((p) => p.motherboardId === boardId)
    .map((p) => cpuMap.get(p.cpuId))
    .filter((x): x is UsedPart<Cpu> => !!x)
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'zh'));

export const usedMatchedBoardsForCpu = (cpuId: string): UsedPart<Motherboard>[] =>
  USED_BOARD_CPU_PAIRS.filter((p) => p.cpuId === cpuId)
    .map((p) => boardMap.get(p.motherboardId))
    .filter((x): x is UsedPart<Motherboard> => !!x)
    .sort((a, b) => a.price - b.price);

export const isUsedMatchedPair = (boardId?: string, cpuId?: string): boolean =>
  !!boardId && !!cpuId && USED_BOARD_CPU_PAIRS.some((p) => p.motherboardId === boardId && p.cpuId === cpuId);

export const usedPairNote = (boardId?: string, cpuId?: string): string | undefined =>
  boardId && cpuId
    ? USED_BOARD_CPU_PAIRS.find((p) => p.motherboardId === boardId && p.cpuId === cpuId)?.note
    : undefined;
