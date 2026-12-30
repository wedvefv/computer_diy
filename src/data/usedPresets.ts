import type { Build } from '@/lib/types';
import { USED_CATALOG } from '@/data/usedCatalog';

const find = <T,>(cat: keyof typeof USED_CATALOG, id: string): T =>
  USED_CATALOG[cat].find((p) => p.id === id) as T;

export interface UsedRecommend {
  id: string;
  label: string;
  name: string;
  subtitle: string;
  parts: Build;
}

/** 全二手「少花钱」推荐档：按真实成交中位价，逐档验证 0 冲突 */
export const USED_RECOMMENDS: UsedRecommend[] = [
  {
    id: 'cheapest',
    label: '¥260 极限',
    name: '极限省钱 · 亮机/办公',
    subtitle: 'H81M + i3-4150 + DDR3 8G 双通道 + 240G + 核显，仅适合上网/打字/追剧',
    parts: {
      motherboard: find('motherboard', 'u-mb-h81m'),
      cpu: find('cpu', 'u-cpu-i3-4150'),
      ram: find('ram', 'u-ram-d3-4x2'),
      ssd: find('ssd', 'u-ssd-kc240'),
      psu: find('psu', 'u-psu-jumper450b'),
      cooler: find('cooler', 'u-cooler-stock-intel'),
      case: find('case', 'u-case-foxconn'),
    },
  },
  {
    id: 'office',
    label: '¥420 办公',
    name: '办公 / Excel 主力',
    subtitle: 'i5-4590 + B85M + DDR3 16G + 240G，核显双屏，表格多开无压力',
    parts: {
      motherboard: find('motherboard', 'u-mb-b85m-d3h'),
      cpu: find('cpu', 'u-cpu-i5-4590'),
      ram: find('ram', 'u-ram-d3-8x2'),
      ssd: find('ssd', 'u-ssd-kc240'),
      psu: find('psu', 'u-psu-jumper450b'),
      cooler: find('cooler', 'u-cooler-stock-intel'),
      case: find('case', 'u-case-foxconn'),
    },
  },
  {
    id: 'netgame',
    label: '¥739 网游',
    name: 'LOL / CF / DNF 网游档',
    subtitle: '在上档基础上加 GTX 960 4G，1080P 全高腾讯全家桶',
    parts: {
      motherboard: find('motherboard', 'u-mb-b85m-d3h'),
      cpu: find('cpu', 'u-cpu-i5-4590'),
      ram: find('ram', 'u-ram-d3-8x2'),
      gpu: find('gpu', 'u-gpu-960-4g'),
      ssd: find('ssd', 'u-ssd-kc240'),
      psu: find('psu', 'u-psu-jumper450b'),
      cooler: find('cooler', 'u-cooler-stock-intel'),
      case: find('case', 'u-case-foxconn'),
    },
  },
  {
    id: 'ddr4-main',
    label: '¥2.1K 甜点',
    name: 'DDR4 主力 · 1080P/2K 入门',
    subtitle: '12400F + B760M D4 + 16G DDR4 + RX 580 8G + 1T NVMe',
    parts: {
      motherboard: find('motherboard', 'u-mb-b760m-a-d4'),
      cpu: find('cpu', 'u-cpu-i5-12400f'),
      ram: find('ram', 'u-ram-d4-8x2'),
      gpu: find('gpu', 'u-gpu-rx580'),
      ssd: find('ssd', 'u-ssd-1t-nvme'),
      psu: find('psu', 'u-psu-mvp600'),
      cooler: find('cooler', 'u-cooler-xuanbing400'),
      case: find('case', 'u-case-office'),
    },
  },
  {
    id: 'ddr4-2k',
    label: '¥3.9K 2K',
    name: 'DDR4 2K 主力 · 大显存',
    subtitle: '12600KF + B760M D4 + RX 6700 XT 12G + 2T NVMe',
    parts: {
      motherboard: find('motherboard', 'u-mb-b760m-a-d4'),
      cpu: find('cpu', 'u-cpu-i5-12600kf'),
      ram: find('ram', 'u-ram-d4-8x2'),
      gpu: find('gpu', 'u-gpu-rx6700xt'),
      ssd: find('ssd', 'u-ssd-2t-nvme'),
      psu: find('psu', 'u-psu-dq650'),
      cooler: find('cooler', 'u-cooler-dashengta'),
      case: find('case', 'u-case-z88'),
    },
  },
];
