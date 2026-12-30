import type { Preset, Build } from '@/lib/types';
import { findPart } from '@/data/catalog';
import { CATEGORY_ORDER } from '@/data/catalog';

function buildFromIds(ids: Partial<Record<keyof Build, string>>): Build {
  const result: Build = {};
  for (const cat of CATEGORY_ORDER) {
    const id = ids[cat];
    if (id) result[cat] = findPart(id);
  }
  return result;
}

/** 8 套真实渠道配置单，全部通过兼容性引擎校验（0 error） */
export const PRESETS: Preset[] = [
  {
    id: 'office', name: '办公核显入门', subtitle: 'i3-14100 + H610 D4，无独显可点亮', budgetLabel: '¥2.6k',
    parts: buildFromIds({
      cpu: 'cpu-i3-14100', motherboard: 'mb-h610m-k-d4', ram: 'ram-d4-16-3200',
      ssd: 'ssd-nv3500-512', cooler: 'cool-e3v2', psu: 'psu-a500dn', case: 'case-kingmini',
    }),
  },
  {
    id: 'entry-1080p', name: 'AM4 入门网游', subtitle: 'R5 5600 + RX 7650 GRE，1080P 高画质', budgetLabel: '¥5k',
    parts: buildFromIds({
      cpu: 'cpu-r5-5600', motherboard: 'mb-a520m-k', gpu: 'gpu-rx7650gre', ram: 'ram-d4-16-3200',
      ssd: 'ssd-nv3500-512', cooler: 'cool-ax120', psu: 'psu-a650bnl', case: 'case-pag200l',
    }),
  },
  {
    id: 'nvidia-1080p', name: '1080P 高刷 N 卡', subtitle: 'i5-12600KF + RTX 5060，FPS 网游', budgetLabel: '¥7.2k',
    parts: buildFromIds({
      cpu: 'cpu-i5-12600KF', motherboard: 'mb-b760m-a-wifi-d4', gpu: 'gpu-rtx5060', ram: 'ram-d4-16-3200',
      ssd: 'ssd-nv7200-1t', cooler: 'cool-ak120', psu: 'psu-vic650bd', case: 'case-s960v2',
    }),
  },
  {
    id: 'am5-2k', name: 'AM5 2K 甜点', subtitle: '9600X + RX 9060 XT，单条 D5 过渡', budgetLabel: '¥8k',
    parts: buildFromIds({
      cpu: 'cpu-r5-9600x', motherboard: 'mb-b840m-gaming', gpu: 'gpu-rx9060xt-8g', ram: 'ram-d5-16-6000',
      ssd: 'ssd-nv7200-1t', cooler: 'cool-x600a', psu: 'psu-vic650bd', case: 'case-xuanwu',
    }),
  },
  {
    id: 'allround-2k', name: '2K 全能主力', subtitle: '14600KF + RTX 5060 Ti 8G，游戏/剪辑兼顾', budgetLabel: '¥8.8k',
    parts: buildFromIds({
      cpu: 'cpu-i5-14600KF', motherboard: 'mb-b760m-gaming-d4', gpu: 'gpu-rtx5060ti-8g', ram: 'ram-d4-32-3200',
      ssd: 'ssd-nv7200-1t', cooler: 'cool-a60', psu: 'psu-bh650', case: 'case-s960v2',
    }),
  },
  {
    id: 'x3d-2k', name: 'X3D 网游性价比', subtitle: '7800X3D + RX 9070 GRE，2K 光栅通杀', budgetLabel: '¥11.7k',
    parts: buildFromIds({
      cpu: 'cpu-r7-7800x3d', motherboard: 'mb-b850m-gaming', gpu: 'gpu-rx9070gre', ram: 'ram-d5-24-6000',
      ssd: 'ssd-s790-1t', cooler: 'cool-sj-a080', psu: 'psu-g850ls', case: 'case-flylight',
    }),
  },
  {
    id: '4k-game', name: '4K 游戏旗舰', subtitle: '9800X3D + RX 9070 XT 16G', budgetLabel: '¥15k',
    parts: buildFromIds({
      cpu: 'cpu-r7-9800x3d', motherboard: 'mb-b850m-tuf', gpu: 'gpu-rx9070xt', ram: 'ram-d5-24-6000',
      ssd: 'ssd-tiplus7100s-1t', cooler: 'cool-sj-a080', psu: 'psu-g850ls', case: 'case-neptune',
    }),
  },
  {
    id: 'ultra-prod', name: 'Intel 新平台生产力', subtitle: 'Ultra 7 270K Plus 24 核 + RTX 5070 Ti', budgetLabel: '¥19.4k',
    parts: buildFromIds({
      cpu: 'cpu-u7-270k-plus', motherboard: 'mb-z890-p-d5', gpu: 'gpu-rtx5070ti', ram: 'ram-d5-32-6000',
      ssd: 'ssd-tiplus7100s-1t', cooler: 'cool-sj-a080', psu: 'psu-pq850g', case: 'case-gx750a',
    }),
  },
];
