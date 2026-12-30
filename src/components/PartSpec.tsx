import type { Part } from '@/lib/types';

export function partChips(part: Part): string[] {
  switch (part.category) {
    case 'cpu':
      return [part.socket, `${part.cores}核${part.threads}线程`, `${part.boostGhz}GHz`, `L3 ${part.l3Mb}MB`, `${part.tdpW}W`, part.igpu ? `核显 ${part.igpu}` : '无核显'];
    case 'motherboard':
      return [part.socket, part.chipset, part.memoryType, part.formFactor, `${part.powerPhase} 供电`, `${part.m2Slots}×M.2`, ...(part.wifi ? [part.wifi] : [])];
    case 'gpu':
      return [part.vramGb + 'GB ' + part.vramType, `${part.tdpW}W`, `长 ${part.lengthMm}mm`, part.powerConnector, part.pcie, part.target];
    case 'ram':
      return [part.memoryType, `${part.capacityGb}GB (${part.modules})`, `${part.speedMhz}MHz`, `CL${part.cas}`];
    case 'ssd':
      return [`${part.capacityGb >= 1024 ? part.capacityGb / 1024 + 'TB' : part.capacityGb + 'GB'}`, part.interfaceType, `读 ${part.readMbps}MB/s`];
    case 'cooler':
      return [part.type, `解热 ${part.tdpRatingW}W`, ...(part.type === '风冷' ? [`高 ${part.heightMm}mm`] : [`${part.radiatorMm} 冷排`]), part.sockets.join('/')];
    case 'psu':
      return [`${part.wattage}W`, part.efficiency, part.modular, ...(part.atx31 ? ['ATX 3.1'] : [])];
    case 'case':
      return [part.supportedFormFactors.join('/'), `显卡限长 ${part.maxGpuLengthMm}mm`, `散热限高 ${part.maxCoolerHeightMm}mm`, `支持 ${part.radiatorSupportMm.join('/')} 水冷`];
  }
}

export function partBadge(part: Part): string {
  switch (part.category) {
    case 'cpu': return part.brand;
    case 'gpu': return part.brand;
    case 'motherboard': return part.chipset;
    case 'ram': return part.memoryType;
    case 'ssd': return part.interfaceType.includes('4.0') ? 'PCIe 4.0' : 'PCIe 3.0';
    case 'cooler': return part.type;
    case 'psu': return `${part.wattage}W`;
    case 'case': return part.supportedFormFactors.includes('ATX') ? 'ATX 机箱' : 'M-ATX 机箱';
  }
}
