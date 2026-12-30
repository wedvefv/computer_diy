/** Intel / AMD 同级别对标分组，按 2026 年 12 月定位与渠道价整理 */
export interface CpuMatchup {
  id: string;
  tier: string;
  scene: string;
  intelId: string;
  amdId: string;
  verdict: string;
}

export const CPU_MATCHUPS: CpuMatchup[] = [
  {
    id: 'entry-igpu', tier: '入门核显', scene: '办公 / 网课 / 轻度网游，不装独显',
    intelId: 'cpu-i3-14100', amdId: 'cpu-r5-3400g',
    verdict: 'i3-14100 架构更新、UHD 730 视频硬解更强；3400G 胜在总价最低，仅适合极简预算。',
  },
  {
    id: 'entry-ddr4', tier: '入门主力', scene: '千元内 6 核 + 独显入门配置',
    intelId: 'cpu-i5-12400', amdId: 'cpu-r5-5600',
    verdict: 'R5 5600 三级缓存 32MB、游戏帧数普遍更高；i5-12400 带核显可作亮机备份，D4 平台两者成本接近。',
  },
  {
    id: 'mid-mainstream', tier: '中端主流', scene: '1080P / 2K 游戏甜点，D4 省钱 or D5 战未来',
    intelId: 'cpu-i5-14400F', amdId: 'cpu-r5-7500f',
    verdict: '14400F 10 核 16 线程 + D4 主板便宜，多任务占优；7500F 是 AM5 门票，可无痛升级 9800X3D。',
  },
  {
    id: 'mid-high', tier: '中高端主力', scene: '2K 高画质游戏 + 轻度剪辑',
    intelId: 'cpu-i5-14600KF', amdId: 'cpu-r5-9600x',
    verdict: '14600KF 14 核 20 线程生产力强、D4 平台总价低；9600X 仅 65W，游戏帧数与能效更优，主板/散热更省钱，AM5 可升级。',
  },
  {
    id: 'high-new', tier: '新平台中高端', scene: 'DDR5 新平台，兼顾游戏与多线程',
    intelId: 'cpu-u5-245kf', amdId: 'cpu-r7-9700x',
    verdict: '245KF 14 核频率高、LGA1851 平台扩展强；9700X 8 大核 65W 能效比突出，游戏表现接近且更凉。',
  },
  {
    id: 'high-x3d', tier: '高端游戏 / 多线程', scene: '2K/4K 高刷游戏 or 重度生产力二选一',
    intelId: 'cpu-u7-265kf', amdId: 'cpu-r7-9800x3d',
    verdict: '纯游戏、尤其 FPS 网游选 9800X3D（96MB 3D 缓存）；渲染/编译/本地 AI 多任务选 20 核 265KF，价差明显。',
  },
  {
    id: 'flagship', tier: '旗舰', scene: '不设预算，游戏 + 创作双修',
    intelId: 'cpu-u9-285k', amdId: 'cpu-r9-9950x3d',
    verdict: '285K 24 核 + 4Xe 核显 + NPU，综合多线程与本地 AI 更强；9950X3D 16 核 32 线程 + 128MB 缓存，游戏与生产力双天花板但价格高。',
  },
];

/** 平台适配速查：CPU 插槽 / 芯片组 / 内存代际 */
export interface PlatformRow {
  platform: string;
  socket: string;
  generations: string;
  memoryType: 'DDR4' | 'DDR5';
  chipsets: string;
  upgradePath: string;
}

export const PLATFORMS: PlatformRow[] = [
  { platform: 'Intel 12~14 代 · D4', socket: 'LGA1700', generations: '12 / 13 / 14 代酷睿', memoryType: 'DDR4', chipsets: 'H610 / B760 / Z790(D4)', upgradePath: '已到代际终点，性价比清库存' },
  { platform: 'Intel 12~14 代 · D5', socket: 'LGA1700', generations: '12 / 13 / 14 代酷睿', memoryType: 'DDR5', chipsets: 'B760 / Z790', upgradePath: '已到代际终点，不推荐新装' },
  { platform: 'Intel Core Ultra 200S', socket: 'LGA1851', generations: 'Ultra 5 / 7 / 9 200S', memoryType: 'DDR5', chipsets: 'H810 / B860 / Z890', upgradePath: '新平台，后续仍有迭代' },
  { platform: 'AMD AM4', socket: 'AM4', generations: 'Zen+ / Zen2 / Zen3', memoryType: 'DDR4', chipsets: 'A520 / B550 / X570', upgradePath: '已终局，最低成本入门' },
  { platform: 'AMD AM5', socket: 'AM5', generations: 'Zen4 / Zen5（7000/9000）', memoryType: 'DDR5', chipsets: 'A620 / B840 / B850 / X870E', upgradePath: '官方支持延续至 2029+，升级空间最好' },
];
