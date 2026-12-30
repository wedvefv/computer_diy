export type Category = 'cpu' | 'motherboard' | 'gpu' | 'ram' | 'ssd' | 'cooler' | 'psu' | 'case';

export type Socket = 'LGA1700' | 'LGA1851' | 'AM4' | 'AM5' | 'LGA1150' | 'LGA1151' | 'LGA1200';
export type MemoryType = 'DDR3' | 'DDR4' | 'DDR5';
export type FormFactor = 'ATX' | 'M-ATX' | 'ITX';
export type CpuGeneration = '4th' | '6th' | '7th' | '8th' | '9th' | '10th' | '11th' | '12th' | '13th' | '14th' | '200S'
  | 'Zen1' | 'Zen+' | 'Zen2' | 'Zen3' | 'Zen4' | 'Zen5';

export interface BasePart {
  id: string;
  category: Category;
  brand: string;
  name: string;
  price: number;
  note?: string;
  highlight?: string;
}

export interface Cpu extends BasePart {
  category: 'cpu';
  brand: 'Intel' | 'AMD';
  tier: '入门' | '主流' | '中高端' | '高端' | '旗舰';
  socket: Socket;
  generation: CpuGeneration;
  cores: number;
  threads: number;
  baseGhz?: number;      // 基础主频（用户门槛：≥2.5GHz）
  boostGhz: number;
  l3Mb: number;
  tdpW: number;          // 满载/峰值功耗，用于散热与电源计算
  igpu: string | null;   // null = 无核显，必须配独显
  memorySupport: MemoryType[];
  passmark?: number;
  highlight?: string;
}

export interface Motherboard extends BasePart {
  category: 'motherboard';
  socket: Socket;
  chipset: string;
  memoryType: MemoryType;
  formFactor: FormFactor;
  supportedGenerations: CpuGeneration[];
  powerPhase: string;
  maxCpuTdpW?: number;  // 供电可稳定承载的 CPU 满载功耗上限（W）
  m2Slots: number;
  wifi?: string;
}

export interface Gpu extends BasePart {
  category: 'gpu';
  brand: 'NVIDIA' | 'AMD';
  vramGb: number;
  vramType: string;
  tdpW: number;
  lengthMm: number;
  powerConnector: '无外接' | '6pin' | '8pin' | '8pin×2' | '12V-2x6';
  pcie: string;
  target: '1080P' | '2K' | '4K';
  highlight?: string;
}

export interface Ram extends BasePart {
  category: 'ram';
  memoryType: MemoryType;
  capacityGb: number;
  modules: string;
  speedMhz: number;
  cas: number;
}

export interface Ssd extends BasePart {
  category: 'ssd';
  capacityGb: number;
  interfaceType: 'SATA 2.5"' | 'M.2 NVMe PCIe 3.0' | 'M.2 NVMe PCIe 4.0' | 'M.2 NVMe PCIe 5.0';
  readMbps: number;
}

export interface Cooler extends BasePart {
  category: 'cooler';
  type: '风冷' | '一体式水冷';
  sockets: Socket[];
  tdpRatingW: number;
  heightMm: number;      // 水冷为 0
  radiatorMm?: number;   // 水冷冷排尺寸
}

export interface Psus extends BasePart {
  category: 'psu';
  wattage: number;
  efficiency: '白牌' | '铜牌' | '银牌' | '金牌' | '白金';
  modular: '非模组' | '半模组' | '全模组';
  atx31: boolean;
}

export interface PcCase extends BasePart {
  category: 'case';
  supportedFormFactors: FormFactor[];
  maxGpuLengthMm: number;
  maxCoolerHeightMm: number;
  radiatorSupportMm: number[];
}

export type Part = Cpu | Motherboard | Gpu | Ram | Ssd | Cooler | Psus | PcCase;

export type Build = Partial<{
  cpu: Cpu;
  motherboard: Motherboard;
  gpu: Gpu;
  ram: Ram;
  ssd: Ssd;
  cooler: Cooler;
  psu: Psus;
  case: PcCase;
}>;

export interface Issue {
  level: 'error' | 'warning';
  code: string;
  message: string;
  categories: Category[];
}

export interface Preset {
  id: string;
  name: string;
  subtitle: string;
  budgetLabel: string;
  parts: Build;
}
