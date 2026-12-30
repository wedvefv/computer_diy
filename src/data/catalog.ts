import type {
  Cpu, Motherboard, Gpu, Ram, Ssd, Cooler, Psus, PcCase, Part, Category,
} from '@/lib/types';

/**
 * 本地参考价数据：2026 年 12 月中国大陆电商/装机渠道常见报价（含散片/盒装差异）。
 * 所有型号均为真实存在、可采购的零售型号；插槽、内存代际、板型、功耗、尺寸为官方规格。
 * 价格仅作预算参考，下单前请以实时电商价为准，工作台内可直接改价。
 */
export const PRICE_UPDATED_AT = '2026-12-24';

export const CPUs: Cpu[] = [
  // ---- Intel LGA1700 (12/13/14 代，同时支持 DDR4 / DDR5，取决于主板) ----
  { id: 'cpu-i3-14100', category: 'cpu', brand: 'Intel', name: '酷睿 i3-14100', tier: '入门', socket: 'LGA1700', generation: '14th', cores: 4, threads: 8, boostGhz: 4.7, l3Mb: 12, tdpW: 89, igpu: 'UHD 730', memorySupport: ['DDR4', 'DDR5'], price: 599, note: '散片，带核显可免独显点亮', highlight: '入门办公核显' },
  { id: 'cpu-i5-12400', category: 'cpu', brand: 'Intel', name: '酷睿 i5-12400', tier: '主流', socket: 'LGA1700', generation: '12th', cores: 6, threads: 12, boostGhz: 4.4, l3Mb: 18, tdpW: 117, igpu: 'UHD 730', memorySupport: ['DDR4', 'DDR5'], price: 799, note: '散片，带核显', highlight: '6 核稳定之选' },
  { id: 'cpu-i5-12600KF', category: 'cpu', brand: 'Intel', name: '酷睿 i5-12600KF', tier: '中高端', socket: 'LGA1700', generation: '12th', cores: 10, threads: 16, boostGhz: 4.9, l3Mb: 20, tdpW: 150, igpu: null, memorySupport: ['DDR4', 'DDR5'], price: 889, note: '盒装，需配独显', highlight: '不锁 SA 电压，内存超频友好' },
  { id: 'cpu-i5-14400F', category: 'cpu', brand: 'Intel', name: '酷睿 i5-14400F', tier: '主流', socket: 'LGA1700', generation: '14th', cores: 10, threads: 16, boostGhz: 4.7, l3Mb: 20, tdpW: 148, igpu: null, memorySupport: ['DDR4', 'DDR5'], price: 699, note: '散片，需配独显', highlight: '10 核低价主力' },
  { id: 'cpu-i5-14490F', category: 'cpu', brand: 'Intel', name: '酷睿 i5-14490F', tier: '主流', socket: 'LGA1700', generation: '14th', cores: 10, threads: 16, boostGhz: 4.9, l3Mb: 24, tdpW: 148, igpu: null, memorySupport: ['DDR4', 'DDR5'], price: 799, note: '盒装，需配独显' },
  { id: 'cpu-i5-14600KF', category: 'cpu', brand: 'Intel', name: '酷睿 i5-14600KF', tier: '中高端', socket: 'LGA1700', generation: '14th', cores: 14, threads: 20, boostGhz: 5.3, l3Mb: 24, tdpW: 181, igpu: null, memorySupport: ['DDR4', 'DDR5'], price: 1099, note: '散片 ¥1099 / 盒装约 ¥1279，需配独显', highlight: 'D4 平台性价比全能王' },
  { id: 'cpu-i7-14700KF', category: 'cpu', brand: 'Intel', name: '酷睿 i7-14700KF', tier: '高端', socket: 'LGA1700', generation: '14th', cores: 20, threads: 28, boostGhz: 5.6, l3Mb: 33, tdpW: 253, igpu: null, memorySupport: ['DDR4', 'DDR5'], price: 2484, note: '盒装，需配独显', highlight: '多核生产力' },
  { id: 'cpu-i9-14900KF', category: 'cpu', brand: 'Intel', name: '酷睿 i9-14900KF', tier: '旗舰', socket: 'LGA1700', generation: '14th', cores: 24, threads: 32, boostGhz: 6.0, l3Mb: 36, tdpW: 253, igpu: null, memorySupport: ['DDR4', 'DDR5'], price: 3199, note: '盒装，需配独显；建议刷最新 Intel Default BIOS' },

  // ---- Intel LGA1851 (Core Ultra 200S，仅 DDR5) ----
  { id: 'cpu-u5-230f', category: 'cpu', brand: 'Intel', name: '酷睿 Ultra 5 230F', tier: '主流', socket: 'LGA1851', generation: '200S', cores: 10, threads: 10, boostGhz: 5.0, l3Mb: 24, tdpW: 130, igpu: null, memorySupport: ['DDR5'], price: 1049, note: '盒装，无核显；满载功耗低', highlight: '新平台入门，板 U 可压千元内' },
  { id: 'cpu-u5-245kf', category: 'cpu', brand: 'Intel', name: '酷睿 Ultra 5 245KF', tier: '中高端', socket: 'LGA1851', generation: '200S', cores: 14, threads: 14, boostGhz: 5.2, l3Mb: 24, tdpW: 159, igpu: null, memorySupport: ['DDR5'], price: 1399, note: '盒装，需配独显' },
  { id: 'cpu-u7-265kf', category: 'cpu', brand: 'Intel', name: '酷睿 Ultra 7 265KF', tier: '高端', socket: 'LGA1851', generation: '200S', cores: 20, threads: 20, boostGhz: 5.5, l3Mb: 30, tdpW: 250, igpu: null, memorySupport: ['DDR5'], price: 1455, note: '散片，需配独显', highlight: '20 核，AI/多线程性价比' },
  { id: 'cpu-u7-270k-plus', category: 'cpu', brand: 'Intel', name: '酷睿 Ultra 7 270K Plus', tier: '高端', socket: 'LGA1851', generation: '200S', cores: 24, threads: 24, boostGhz: 5.5, l3Mb: 36, tdpW: 250, igpu: '4Xe 核显', memorySupport: ['DDR5'], price: 2099, note: '盒装，规格对齐 U9 285K', highlight: '24 核带 NPU，性价比旗舰' },
  { id: 'cpu-u9-285k', category: 'cpu', brand: 'Intel', name: '酷睿 Ultra 9 285K', tier: '旗舰', socket: 'LGA1851', generation: '200S', cores: 24, threads: 24, boostGhz: 5.7, l3Mb: 36, tdpW: 250, igpu: '4Xe 核显', memorySupport: ['DDR5'], price: 4699, note: '盒装' },

  // ---- AMD AM4 (DDR4，老平台清库存) ----
  { id: 'cpu-r5-3400g', category: 'cpu', brand: 'AMD', name: '锐龙 5 3400G', tier: '入门', socket: 'AM4', generation: 'Zen+', cores: 4, threads: 8, boostGhz: 4.2, l3Mb: 4, tdpW: 100, igpu: 'Vega 11', memorySupport: ['DDR4'], price: 439, note: '散片，核显可点亮', highlight: '最便宜核显方案' },
  { id: 'cpu-r5-5500', category: 'cpu', brand: 'AMD', name: '锐龙 5 5500', tier: '入门', socket: 'AM4', generation: 'Zen3', cores: 6, threads: 12, boostGhz: 4.2, l3Mb: 16, tdpW: 88, igpu: null, memorySupport: ['DDR4'], price: 500, note: '散片，仅 PCIe 3.0，需配独显' },
  { id: 'cpu-r5-5600', category: 'cpu', brand: 'AMD', name: '锐龙 5 5600', tier: '主流', socket: 'AM4', generation: 'Zen3', cores: 6, threads: 12, boostGhz: 4.4, l3Mb: 32, tdpW: 88, igpu: null, memorySupport: ['DDR4'], price: 659, note: '散片，需配独显', highlight: 'AM4 经典 6 核' },
  { id: 'cpu-r7-5700x', category: 'cpu', brand: 'AMD', name: '锐龙 7 5700X', tier: '中高端', socket: 'AM4', generation: 'Zen3', cores: 8, threads: 16, boostGhz: 4.6, l3Mb: 32, tdpW: 105, igpu: null, memorySupport: ['DDR4'], price: 999, note: '散片，需配独显', highlight: '8 核升级 AM4' },

  // ---- AMD AM5 (Zen4 / Zen5，仅 DDR5，平台延续至 2029+) ----
  { id: 'cpu-r5-7500f', category: 'cpu', brand: 'AMD', name: '锐龙 5 7500F', tier: '主流', socket: 'AM5', generation: 'Zen4', cores: 6, threads: 12, boostGhz: 5.0, l3Mb: 32, tdpW: 88, igpu: null, memorySupport: ['DDR5'], price: 1099, note: '散片，无核显', highlight: 'AM5 入门游戏 U' },
  { id: 'cpu-r5-9500f', category: 'cpu', brand: 'AMD', name: '锐龙 5 9500F', tier: '主流', socket: 'AM5', generation: 'Zen5', cores: 6, threads: 12, boostGhz: 5.0, l3Mb: 32, tdpW: 88, igpu: null, memorySupport: ['DDR5'], price: 1299, note: '盒装，需配独显' },
  { id: 'cpu-r5-9600x', category: 'cpu', brand: 'AMD', name: '锐龙 5 9600X', tier: '中高端', socket: 'AM5', generation: 'Zen5', cores: 6, threads: 12, boostGhz: 5.4, l3Mb: 32, tdpW: 88, igpu: '2CU 核显', memorySupport: ['DDR5'], price: 1169, note: '散片约 ¥1169 / 盒装约 ¥1199~1499', highlight: '65W 低功耗，单条 D5 也能打' },
  { id: 'cpu-r7-9700x', category: 'cpu', brand: 'AMD', name: '锐龙 7 9700X', tier: '高端', socket: 'AM5', generation: 'Zen5', cores: 8, threads: 16, boostGhz: 5.5, l3Mb: 32, tdpW: 105, igpu: '2CU 核显', memorySupport: ['DDR5'], price: 1989, note: '盒装渠道价 ¥1989~2849', highlight: '8 核全能低功耗' },
  { id: 'cpu-r7-7800x3d', category: 'cpu', brand: 'AMD', name: '锐龙 7 7800X3D', tier: '高端', socket: 'AM5', generation: 'Zen4', cores: 8, threads: 16, boostGhz: 5.0, l3Mb: 96, tdpW: 120, igpu: '2CU 核显', memorySupport: ['DDR5'], price: 1699, note: '散片，96MB 3D V-Cache', highlight: '网游帧数神器' },
  { id: 'cpu-r7-9800x3d', category: 'cpu', brand: 'AMD', name: '锐龙 7 9800X3D', tier: '旗舰', socket: 'AM5', generation: 'Zen5', cores: 8, threads: 16, boostGhz: 5.2, l3Mb: 96, tdpW: 120, igpu: '2CU 核显', memorySupport: ['DDR5'], price: 2399, note: '散片 ¥2399 / 盒装约 ¥3299', highlight: '当前游戏 CPU 天花板' },
  { id: 'cpu-r7-9850x3d', category: 'cpu', brand: 'AMD', name: '锐龙 7 9850X3D', tier: '旗舰', socket: 'AM5', generation: 'Zen5', cores: 8, threads: 16, boostGhz: 5.6, l3Mb: 96, tdpW: 120, igpu: '2CU 核显', memorySupport: ['DDR5'], price: 3599, note: '盒装', highlight: '3D 缓存高频版' },
  { id: 'cpu-r9-9950x3d', category: 'cpu', brand: 'AMD', name: '锐龙 9 9950X3D', tier: '旗舰', socket: 'AM5', generation: 'Zen5', cores: 16, threads: 32, boostGhz: 5.7, l3Mb: 128, tdpW: 170, igpu: '2CU 核显', memorySupport: ['DDR5'], price: 6339, note: '盒装', highlight: '游戏 + 生产力双旗舰' },
];

export const Motherboards: Motherboard[] = [
  // ---- LGA1700 · DDR4 ----
  { id: 'mb-h610m-s-d4', category: 'motherboard', brand: '微星', name: 'PRO H610M-S D4', chipset: 'H610', socket: 'LGA1700', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '6+1+1', maxCpuTdpW: 125, m2Slots: 1, price: 388 },
  { id: 'mb-h610m-k-d4', category: 'motherboard', brand: '华硕', name: 'PRIME H610M-K D4 ARGB', chipset: 'H610', socket: 'LGA1700', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '6+1', maxCpuTdpW: 125, m2Slots: 1, price: 499 },
  { id: 'mb-b760m-f-d4', category: 'motherboard', brand: '华硕', name: 'PRIME B760M-F D4 ARGB', chipset: 'B760', socket: 'LGA1700', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '8+1', maxCpuTdpW: 180, m2Slots: 2, price: 589 },
  { id: 'mb-b760m-maxsun-d4', category: 'motherboard', brand: '铭瑄', name: '终结者 B760M D4 V2', chipset: 'B760', socket: 'LGA1700', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '8+1+1', maxCpuTdpW: 180, m2Slots: 2, price: 719 },
  { id: 'mb-b760m-a-wifi-d4', category: 'motherboard', brand: '微星', name: 'PRO B760M-A WIFI DDR4 II', chipset: 'B760', socket: 'LGA1700', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '12+1+1', maxCpuTdpW: 253, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 899, note: '12+1+1 供电，适合 12600KF / 14600KF' },
  { id: 'mb-b760m-gaming-d4', category: 'motherboard', brand: '微星', name: 'B760M GAMING PLUS WIFI D4', chipset: 'B760', socket: 'LGA1700', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '12+1+1', maxCpuTdpW: 253, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 1099 },
  // ---- LGA1700 · DDR5 ----
  { id: 'mb-b760m-gaming-d5', category: 'motherboard', brand: '微星', name: 'B760M GAMING PLUS WIFI', chipset: 'B760', socket: 'LGA1700', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '12+1+1', maxCpuTdpW: 253, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 1399 },
  { id: 'mb-z790-carbon', category: 'motherboard', brand: '微星', name: 'MPG Z790 CARBON WIFI', chipset: 'Z790', socket: 'LGA1700', memoryType: 'DDR5', formFactor: 'ATX', supportedGenerations: ['12th', '13th', '14th'], powerPhase: '19+1+1', maxCpuTdpW: 300, m2Slots: 5, wifi: 'Wi-Fi 7', price: 2499, note: '支持 CPU 超频' },
  // ---- LGA1851 · DDR5 ----
  { id: 'mb-h810m-k-d5', category: 'motherboard', brand: '华硕', name: 'PRIME H810M-K D5', chipset: 'H810', socket: 'LGA1851', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['200S'], powerPhase: '6+1+1', maxCpuTdpW: 130, m2Slots: 1, price: 699 },
  { id: 'mb-b860m-gaming', category: 'motherboard', brand: '微星', name: 'B860M GAMING PLUS WIFI6E', chipset: 'B860', socket: 'LGA1851', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['200S'], powerPhase: '12+1+1', maxCpuTdpW: 250, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 820 },
  { id: 'mb-z890-p-d5', category: 'motherboard', brand: '华硕', name: 'PRIME Z890-P WIFI D5', chipset: 'Z890', socket: 'LGA1851', memoryType: 'DDR5', formFactor: 'ATX', supportedGenerations: ['200S'], powerPhase: '16+1+2', maxCpuTdpW: 300, m2Slots: 4, wifi: 'Wi-Fi 7', price: 1499 },
  { id: 'mb-z890-carbon', category: 'motherboard', brand: '微星', name: 'MPG Z890 CARBON WIFI', chipset: 'Z890', socket: 'LGA1851', memoryType: 'DDR5', formFactor: 'ATX', supportedGenerations: ['200S'], powerPhase: '20+1+2', maxCpuTdpW: 300, m2Slots: 5, wifi: 'Wi-Fi 7', price: 2799 },
  // ---- AM4 · DDR4 ----
  { id: 'mb-a520m-k', category: 'motherboard', brand: '华硕', name: 'PRIME A520M-K D4 大师', chipset: 'A520', socket: 'AM4', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['Zen+', 'Zen2', 'Zen3'], powerPhase: '5+1', maxCpuTdpW: 105, m2Slots: 1, price: 339 },
  { id: 'mb-a520m-a-pro', category: 'motherboard', brand: '微星', name: 'A520M-A PRO', chipset: 'A520', socket: 'AM4', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['Zen+', 'Zen2', 'Zen3'], powerPhase: '5+1', maxCpuTdpW: 105, m2Slots: 1, price: 369 },
  { id: 'mb-b550m-h', category: 'motherboard', brand: '技嘉', name: 'B550M H ARGB', chipset: 'B550', socket: 'AM4', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['Zen2', 'Zen3'], powerPhase: '5+3', maxCpuTdpW: 120, m2Slots: 2, price: 347, note: '不支持 3400G（Zen+）' },
  { id: 'mb-b550m-mortar', category: 'motherboard', brand: '微星', name: 'B550M MORTAR 迫击炮', chipset: 'B550', socket: 'AM4', memoryType: 'DDR4', formFactor: 'M-ATX', supportedGenerations: ['Zen2', 'Zen3'], powerPhase: '10+2+1', maxCpuTdpW: 200, m2Slots: 2, price: 799 },
  // ---- AM5 · DDR5 ----
  { id: 'mb-a620m-b', category: 'motherboard', brand: '微星', name: 'PRO A620M-B', chipset: 'A620', socket: 'AM5', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '6+2+1', maxCpuTdpW: 120, m2Slots: 2, price: 549 },
  { id: 'mb-b840m-gaming', category: 'motherboard', brand: '微星', name: 'B840M GAMING WIFI6E D5', chipset: 'B840', socket: 'AM5', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '8+2+1', maxCpuTdpW: 160, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 899 },
  { id: 'mb-b850m-force', category: 'motherboard', brand: '技嘉', name: 'B850M FORCE WIFI6E 战鹰', chipset: 'B850', socket: 'AM5', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '10+2+2', maxCpuTdpW: 200, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 770, note: '供电强，性价比高' },
  { id: 'mb-b850m-gaming', category: 'motherboard', brand: '微星', name: 'B850M GAMING WIFI', chipset: 'B850', socket: 'AM5', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '10+2+1', maxCpuTdpW: 200, m2Slots: 2, wifi: 'Wi-Fi 6E', price: 999 },
  { id: 'mb-b850m-tuf', category: 'motherboard', brand: '华硕', name: 'TUF GAMING B850M-PLUS WIFI7', chipset: 'B850', socket: 'AM5', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '14+2+1', maxCpuTdpW: 250, m2Slots: 3, wifi: 'Wi-Fi 7', price: 1299 },
  { id: 'mb-b850m-aorus-ice', category: 'motherboard', brand: '技嘉', name: 'B850M AORUS ELITE WIFI7 ICE-P', chipset: 'B850', socket: 'AM5', memoryType: 'DDR5', formFactor: 'M-ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '12+2+2', maxCpuTdpW: 220, m2Slots: 3, wifi: 'Wi-Fi 7', price: 1399 },
  { id: 'mb-x870e-carbon', category: 'motherboard', brand: '微星', name: 'MPG X870E CARBON WIFI', chipset: 'X870E', socket: 'AM5', memoryType: 'DDR5', formFactor: 'ATX', supportedGenerations: ['Zen4', 'Zen5'], powerPhase: '18+2+2', maxCpuTdpW: 300, m2Slots: 5, wifi: 'Wi-Fi 7', price: 2499 },
];

export const GPUs: Gpu[] = [
  { id: 'gpu-rx6500xt', category: 'gpu', brand: 'AMD', name: '瀚铠 RX 6500 XT 4G', vramGb: 4, vramType: 'GDDR6', tdpW: 107, lengthMm: 180, powerConnector: '6pin', pcie: 'PCIe 4.0 x4', target: '1080P', price: 1045, note: '千元级入门独显' },
  { id: 'gpu-rx7650gre', category: 'gpu', brand: 'AMD', name: '瀚铠 RX 7650 GRE 8G 合金', vramGb: 8, vramType: 'GDDR6', tdpW: 170, lengthMm: 240, powerConnector: '8pin', pcie: 'PCIe 4.0 x8', target: '1080P', price: 2299, note: '渠道价 ¥2200~2499，对标 RTX 4060', highlight: '1080P 性价比' },
  { id: 'gpu-rtx5050', category: 'gpu', brand: 'NVIDIA', name: '万丽 RTX 5050 8G 星云', vramGb: 8, vramType: 'GDDR7', tdpW: 130, lengthMm: 200, powerConnector: '8pin', pcie: 'PCIe 5.0 x8', target: '1080P', price: 2799 },
  { id: 'gpu-rx9060xt-8g', category: 'gpu', brand: 'AMD', name: '瀚铠 RX 9060 XT 8G', vramGb: 8, vramType: 'GDDR6', tdpW: 160, lengthMm: 240, powerConnector: '8pin', pcie: 'PCIe 5.0 x8', target: '1080P', price: 2999, note: '对标 RTX 5060', highlight: '新架构甜点' },
  { id: 'gpu-rtx5060', category: 'gpu', brand: 'NVIDIA', name: '华硕 DUAL RTX 5060 O8G', vramGb: 8, vramType: 'GDDR7', tdpW: 145, lengthMm: 200, powerConnector: '8pin', pcie: 'PCIe 5.0 x8', target: '1080P', price: 3349, note: '渠道价 ¥3349~3499', highlight: '1080P 高刷 / DLSS 5' },
  { id: 'gpu-rtx5060ti-8g', category: 'gpu', brand: 'NVIDIA', name: '华硕 DUAL RTX 5060 Ti O8G', vramGb: 8, vramType: 'GDDR7', tdpW: 180, lengthMm: 230, powerConnector: '8pin', pcie: 'PCIe 5.0 x8', target: '2K', price: 3999, note: '渠道价 ¥3999~4099', highlight: '2K 主流甜点' },
  { id: 'gpu-rtx5060ti-16g', category: 'gpu', brand: 'NVIDIA', name: '微星 RTX 5060 Ti 16G GAMING TRIO OC', vramGb: 16, vramType: 'GDDR7', tdpW: 180, lengthMm: 300, powerConnector: '8pin', pcie: 'PCIe 5.0 x8', target: '2K', price: 4699, note: '16G 大显存，适合 AI/生产力' },
  { id: 'gpu-rx9070gre', category: 'gpu', brand: 'AMD', name: '瀚铠 RX 9070 GRE 12G 合金', vramGb: 12, vramType: 'GDDR6', tdpW: 220, lengthMm: 280, powerConnector: '8pin×2', pcie: 'PCIe 5.0 x16', target: '2K', price: 4499, note: '仅落后 RTX 5070 约 5%~10%', highlight: '2K 光栅性价比之王' },
  { id: 'gpu-rx9070xt', category: 'gpu', brand: 'AMD', name: '瀚铠 RX 9070 XT 超合金 16G', vramGb: 16, vramType: 'GDDR6', tdpW: 304, lengthMm: 320, powerConnector: '8pin×2', pcie: 'PCIe 5.0 x16', target: '4K', price: 6499, note: '性能略强于 RTX 5070 Ti', highlight: '4K 游戏高性价比' },
  { id: 'gpu-rtx5070', category: 'gpu', brand: 'NVIDIA', name: '华硕 DUAL RTX 5070 O12G 雪豹', vramGb: 12, vramType: 'GDDR7', tdpW: 250, lengthMm: 242, powerConnector: '12V-2x6', pcie: 'PCIe 5.0 x16', target: '2K', price: 7099, note: '2026 年底涨价明显' },
  { id: 'gpu-rtx5070ti', category: 'gpu', brand: 'NVIDIA', name: '微星 RTX 5070 Ti 16G VENTUS 3X', vramGb: 16, vramType: 'GDDR7', tdpW: 300, lengthMm: 300, powerConnector: '12V-2x6', pcie: 'PCIe 5.0 x16', target: '4K', price: 10599, note: '渠道价 ¥10230~10599', highlight: '4K + 生产力通吃' },
  { id: 'gpu-rtx5080', category: 'gpu', brand: 'NVIDIA', name: '七彩虹 RTX 5080 16G 火神 OC', vramGb: 16, vramType: 'GDDR7', tdpW: 360, lengthMm: 330, powerConnector: '12V-2x6', pcie: 'PCIe 5.0 x16', target: '4K', price: 12999, note: '高端 4K 光追' },
  { id: 'gpu-rtx5090', category: 'gpu', brand: 'NVIDIA', name: '华硕 TUF RTX 5090 32G OC', vramGb: 32, vramType: 'GDDR7', tdpW: 575, lengthMm: 348, powerConnector: '12V-2x6', pcie: 'PCIe 5.0 x16', target: '4K', price: 21999, note: '建议搭配 1000W 以上电源', highlight: '极限性能 / 本地 AI' },
];

export const RAMs: Ram[] = [
  { id: 'ram-d4-16-3200', category: 'ram', brand: '玖合', name: '星舞 DDR4 3200 16GB (8G×2) C16', memoryType: 'DDR4', capacityGb: 16, modules: '8GB×2', speedMhz: 3200, cas: 16, price: 659 },
  { id: 'ram-d4-32-3200', category: 'ram', brand: '金百达', name: '银爵 DDR4 3200 32GB (16G×2) C16', memoryType: 'DDR4', capacityGb: 32, modules: '16GB×2', speedMhz: 3200, cas: 16, price: 1199 },
  { id: 'ram-d5-16-6000', category: 'ram', brand: '金百达', name: '银爵 DDR5 6000 16GB 单条 C36', memoryType: 'DDR5', capacityGb: 16, modules: '16GB×1', speedMhz: 6000, cas: 36, price: 1599, note: 'D5 涨价期单条过渡方案，后续可补双通道' },
  { id: 'ram-d5-24-6000', category: 'ram', brand: '佰维', name: 'HX100 DDR5 6000 24GB 单条 C30', memoryType: 'DDR5', capacityGb: 24, modules: '24GB×1', speedMhz: 6000, cas: 30, price: 2499 },
  { id: 'ram-d5-32-6400', category: 'ram', brand: '芝奇', name: '皇家戟 DDR5 6400 32GB (16G×2)', memoryType: 'DDR5', capacityGb: 32, modules: '16GB×2', speedMhz: 6400, cas: 32, price: 2059, note: 'ZOL 网友方案渠道价，波动较大' },
  { id: 'ram-d5-32-6000', category: 'ram', brand: '阿斯加特', name: '海姆达尔 DDR5 6000 32GB (16G×2)', memoryType: 'DDR5', capacityGb: 32, modules: '16GB×2', speedMhz: 6000, cas: 36, price: 3099 },
  { id: 'ram-d5-64-6400', category: 'ram', brand: '芝奇', name: '皇家戟 DDR5 6400 64GB (32G×2)', memoryType: 'DDR5', capacityGb: 64, modules: '32GB×2', speedMhz: 6400, cas: 32, price: 4999 },
];

export const SSDs: Ssd[] = [
  { id: 'ssd-nv3500-512', category: 'ssd', brand: '佰维', name: 'NV3500 512GB', capacityGb: 512, interfaceType: 'M.2 NVMe PCIe 3.0', readMbps: 3200, price: 499 },
  { id: 'ssd-pc411-512', category: 'ssd', brand: '长江存储', name: 'PC411 512GB', capacityGb: 512, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 6000, price: 425 },
  { id: 'ssd-pc411-1t', category: 'ssd', brand: '长江存储', name: 'PC411 1TB', capacityGb: 1024, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 7000, price: 820 },
  { id: 'ssd-nv7200-1t', category: 'ssd', brand: '佰维', name: 'NV7200 1TB', capacityGb: 1024, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 7200, price: 799 },
  { id: 'ssd-s790-1t', category: 'ssd', brand: '梵想', name: 'S790 1TB', capacityGb: 1024, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 7400, price: 909 },
  { id: 'ssd-ares-1t', category: 'ssd', brand: '雷克沙', name: 'ARES 战神 1TB', capacityGb: 1024, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 7400, price: 999 },
  { id: 'ssd-tiplus7100s-1t', category: 'ssd', brand: '致态', name: 'TiPlus7100s 1TB', capacityGb: 1024, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 7400, price: 1099 },
  { id: 'ssd-990pro-4t', category: 'ssd', brand: '三星', name: '990 PRO 4TB', capacityGb: 4096, interfaceType: 'M.2 NVMe PCIe 4.0', readMbps: 7450, price: 2299 },
];

export const Coolers: Cooler[] = [
  { id: 'cool-e3v2', category: 'cooler', brand: '雅浚', name: 'E3v2 四热管', type: '风冷', sockets: ['LGA1700', 'AM4'], tdpRatingW: 120, heightMm: 150, price: 69 },
  { id: 'cool-s4', category: 'cooler', brand: '追风者', name: 'S4 四热管', type: '风冷', sockets: ['LGA1700', 'AM4', 'AM5'], tdpRatingW: 120, heightMm: 148, price: 53 },
  { id: 'cool-ax120', category: 'cooler', brand: '利民', name: 'AX120 R SE PLUS', type: '风冷', sockets: ['LGA1700', 'LGA1851', 'AM4', 'AM5'], tdpRatingW: 180, heightMm: 154, price: 88 },
  { id: 'cool-ak120', category: 'cooler', brand: '利民', name: 'AK 120 SE 五热管', type: '风冷', sockets: ['LGA1700', 'AM4', 'AM5'], tdpRatingW: 200, heightMm: 158, price: 89 },
  { id: 'cool-cr1000max', category: 'cooler', brand: '乔思伯', name: 'CR1000Max 六热管', type: '风冷', sockets: ['LGA1700', 'LGA1851', 'AM4', 'AM5'], tdpRatingW: 200, heightMm: 155, price: 75 },
  { id: 'cool-x600a', category: 'cooler', brand: '雅浚', name: 'X600A PRO ARGB 六热管', type: '风冷', sockets: ['LGA1700', 'AM4', 'AM5'], tdpRatingW: 200, heightMm: 156, price: 129 },
  { id: 'cool-a60', category: 'cooler', brand: '酷里奥', name: 'A60 ARGB 双塔六热管', type: '风冷', sockets: ['LGA1700', 'AM4', 'AM5'], tdpRatingW: 220, heightMm: 158, price: 139 },
  { id: 'cool-pa120', category: 'cooler', brand: '利民', name: 'PA120 SE ARGB 双塔六热管', type: '风冷', sockets: ['LGA1700', 'AM4', 'AM5'], tdpRatingW: 250, heightMm: 158, price: 179 },
  { id: 'cool-rt620', category: 'cooler', brand: '超频三', name: 'RT620 Pro TC 双塔六热管', type: '风冷', sockets: ['LGA1700', 'LGA1851', 'AM4', 'AM5'], tdpRatingW: 250, heightMm: 160, price: 239 },
  { id: 'cool-sj-a080', category: 'cooler', brand: '钛坦', name: 'SJ-A080 360 水冷 ARGB', type: '一体式水冷', sockets: ['LGA1700', 'LGA1851', 'AM4', 'AM5'], tdpRatingW: 300, heightMm: 0, radiatorMm: 360, price: 369 },
  { id: 'cool-ae360', category: 'cooler', brand: '利民', name: 'AE 360 WHITE ARGB V2', type: '一体式水冷', sockets: ['LGA1700', 'LGA1851', 'AM4', 'AM5'], tdpRatingW: 300, heightMm: 0, radiatorMm: 360, price: 398 },
];

export const PSUs: Psus[] = [
  { id: 'psu-a500dn', category: 'psu', brand: '微星', name: 'A500DN 500W', wattage: 500, efficiency: '白牌', modular: '非模组', atx31: false, price: 199 },
  { id: 'psu-e800-650', category: 'psu', brand: '先马', name: '平头哥 E800 650W', wattage: 650, efficiency: '白牌', modular: '非模组', atx31: false, price: 143 },
  { id: 'psu-adm-600', category: 'psu', brand: '威刚', name: '魔核 600W', wattage: 600, efficiency: '铜牌', modular: '非模组', atx31: false, price: 180 },
  { id: 'psu-a650bnl', category: 'psu', brand: '微星', name: 'MAG A650BNL 650W', wattage: 650, efficiency: '铜牌', modular: '非模组', atx31: false, price: 269 },
  { id: 'psu-gm650', category: 'psu', brand: '鑫谷', name: 'GM650W 金牌全模', wattage: 650, efficiency: '金牌', modular: '全模组', atx31: false, price: 299 },
  { id: 'psu-vic650bd', category: 'psu', brand: '全汉', name: 'VIC650BD 650W', wattage: 650, efficiency: '铜牌', modular: '非模组', atx31: true, price: 299 },
  { id: 'psu-bh650', category: 'psu', brand: '追风者', name: 'AMP BH650W', wattage: 650, efficiency: '铜牌', modular: '非模组', atx31: true, price: 339 },
  { id: 'psu-gx750', category: 'psu', brand: '航嘉', name: 'GX750 750W 金牌全模', wattage: 750, efficiency: '金牌', modular: '全模组', atx31: true, price: 459 },
  { id: 'psu-pq850g', category: 'psu', brand: '九州风神', name: 'PQ850G 850W 金牌全模', wattage: 850, efficiency: '金牌', modular: '全模组', atx31: true, price: 440 },
  { id: 'psu-g850ls', category: 'psu', brand: '微星', name: 'G850LS 850W 金牌全模', wattage: 850, efficiency: '金牌', modular: '全模组', atx31: true, price: 549 },
  { id: 'psu-coregx850', category: 'psu', brand: '海韵', name: 'Core GX850 850W', wattage: 850, efficiency: '金牌', modular: '全模组', atx31: true, price: 899 },
  { id: 'psu-rm1000x', category: 'psu', brand: '海韵', name: 'VERTEX GX-1000 1000W', wattage: 1000, efficiency: '金牌', modular: '全模组', atx31: true, price: 1299 },
];

export const Cases: PcCase[] = [
  { id: 'case-v18', category: 'case', brand: '爱国者', name: 'V18', supportedFormFactors: ['ATX', 'M-ATX', 'ITX'], maxGpuLengthMm: 320, maxCoolerHeightMm: 155, radiatorSupportMm: [240], price: 80 },
  { id: 'case-night5', category: 'case', brand: '航嘉', name: '暗夜猎手 5', supportedFormFactors: ['ATX', 'M-ATX', 'ITX'], maxGpuLengthMm: 330, maxCoolerHeightMm: 160, radiatorSupportMm: [240], price: 92 },
  { id: 'case-kingmini', category: 'case', brand: 'TT', name: '金刚 Mini', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 320, maxCoolerHeightMm: 155, radiatorSupportMm: [240], price: 99 },
  { id: 'case-s900', category: 'case', brand: '航嘉', name: 'S900 暴风雪', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 320, maxCoolerHeightMm: 160, radiatorSupportMm: [240], price: 109 },
  { id: 'case-chitu1', category: 'case', brand: '先马', name: '赤兔 1 号', supportedFormFactors: ['ATX', 'M-ATX', 'ITX'], maxGpuLengthMm: 400, maxCoolerHeightMm: 165, radiatorSupportMm: [240, 360], price: 120 },
  { id: 'case-u502', category: 'case', brand: '鑫谷', name: 'U502 海景房', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 340, maxCoolerHeightMm: 160, radiatorSupportMm: [240], price: 149 },
  { id: 'case-xuanwu', category: 'case', brand: '玩嘉', name: '玄武 PRO 海景房', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 340, maxCoolerHeightMm: 160, radiatorSupportMm: [240], price: 149 },
  { id: 'case-pag200l', category: 'case', brand: '微星', name: 'PAG 200L 龙菱 2', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 320, maxCoolerHeightMm: 160, radiatorSupportMm: [240], price: 169 },
  { id: 'case-s960v2', category: 'case', brand: '航嘉', name: 'S960V2 海景房', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 340, maxCoolerHeightMm: 160, radiatorSupportMm: [240], price: 169 },
  { id: 'case-gx750a', category: 'case', brand: '航嘉', name: 'GX750A', supportedFormFactors: ['ATX', 'M-ATX', 'ITX'], maxGpuLengthMm: 360, maxCoolerHeightMm: 170, radiatorSupportMm: [240, 360], price: 199 },
  { id: 'case-flylight', category: 'case', brand: '先马', name: '小映像 FLY LIGHT', supportedFormFactors: ['M-ATX', 'ITX'], maxGpuLengthMm: 360, maxCoolerHeightMm: 165, radiatorSupportMm: [240, 360], price: 219 },
  { id: 'case-haowujing', category: 'case', brand: '先马', name: '昊境界 海景房', supportedFormFactors: ['ATX', 'M-ATX', 'ITX'], maxGpuLengthMm: 400, maxCoolerHeightMm: 180, radiatorSupportMm: [240, 360], price: 230 },
  { id: 'case-neptune', category: 'case', brand: '华硕', name: '海王星 EVO 海景房', supportedFormFactors: ['ATX', 'M-ATX', 'ITX'], maxGpuLengthMm: 380, maxCoolerHeightMm: 170, radiatorSupportMm: [240, 360], price: 299 },
];

export const CATALOG: Record<Category, Part[]> = {
  cpu: CPUs,
  motherboard: Motherboards,
  gpu: GPUs,
  ram: RAMs,
  ssd: SSDs,
  cooler: Coolers,
  psu: PSUs,
  case: Cases,
};

export const CATEGORY_META: Record<Category, { label: string; short: string; required: boolean; hint: string }> = {
  cpu: { label: '处理器 CPU', short: 'CPU', required: true, hint: '决定平台插槽与内存代际' },
  motherboard: { label: '主板', short: '主板', required: true, hint: '需匹配 CPU 插槽与代际' },
  ram: { label: '内存', short: '内存', required: true, hint: '由主板决定 DDR4 / DDR5' },
  gpu: { label: '显卡', short: '显卡', required: false, hint: '无核显 CPU 必须配独显' },
  ssd: { label: '固态硬盘', short: '硬盘', required: true, hint: 'M.2 NVMe 通用' },
  cooler: { label: '散热器', short: '散热', required: true, hint: '按 CPU 功耗与插槽匹配' },
  psu: { label: '电源', short: '电源', required: true, hint: '按整机峰值功耗留余量' },
  case: { label: '机箱', short: '机箱', required: true, hint: '校验板型 / 显卡长 / 散热高' },
};

export const CATEGORY_ORDER: Category[] = ['cpu', 'motherboard', 'gpu', 'ram', 'ssd', 'cooler', 'psu', 'case'];

export function findPart<T extends Part>(id: string | undefined): T | undefined {
  if (!id) return undefined;
  for (const list of Object.values(CATALOG)) {
    const hit = list.find((p) => p.id === id);
    if (hit) return hit as T;
  }
  return undefined;
}
