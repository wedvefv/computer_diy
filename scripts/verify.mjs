/**
 * 数据一致性自检（Node 22 --experimental-strip-types，无需额外依赖）
 * 将 TS 源码的 @/ 别名改写为相对路径后直接执行，校验：
 *   1. 所有预设整机 0 兼容性错误
 *   2. 每颗 CPU 都有可用主板，每块主板都有可用 CPU
 *   3. 对标表 ID 全部有效、所有价格为正
 *   4. 全局组合可解性（任意 CPU 都能凑出完整合法配置）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, '.verify');
fs.mkdirSync(outDir, { recursive: true });

const files = {
  'src/lib/types.ts': 'types.mts',
  'src/data/catalog.ts': 'catalog.mts',
  'src/data/presets.ts': 'presets.mts',
  'src/data/comparisons.ts': 'comparisons.mts',
  'src/data/boardCpuPairs.ts': 'boardCpuPairs.mts',
  'src/lib/compatibility.ts': 'compatibility.mts',
  'src/lib/matrix.ts': 'matrix.mts',
  'src/data/usedCatalog.ts': 'usedCatalog.mts',
  'src/data/usedBoardCpuPairs.ts': 'usedBoardCpuPairs.mts',
  'src/data/usedPresets.ts': 'usedPresets.mts',
  'src/lib/usedEngine.ts': 'usedEngine.mts',
};

for (const [src, dest] of Object.entries(files)) {
  let code = fs.readFileSync(path.join(root, src), 'utf8');
  code = code.replace(/from '@\/lib\/types'/g, "from './types.mts'")
             .replace(/from '@\/data\/catalog'/g, "from './catalog.mts'")
             .replace(/from '@\/data\/boardCpuPairs'/g, "from './boardCpuPairs.mts'")
             .replace(/from '@\/lib\/compatibility'/g, "from './compatibility.mts'")
             .replace(/from '@\/lib\/matrix'/g, "from './matrix.mts'")
             .replace(/from '@\/data\/usedCatalog'/g, "from './usedCatalog.mts'")
             .replace(/from '@\/data\/usedBoardCpuPairs'/g, "from './usedBoardCpuPairs.mts'")
             .replace(/from '@\/data\/usedPresets'/g, "from './usedPresets.mts'")
             .replace(/from '@\/lib\/usedEngine'/g, "from './usedEngine.mts'");
  fs.writeFileSync(path.join(outDir, dest), code);
}

const runner = `
import { CPUs, Motherboards, GPUs, RAMs, SSDs, Coolers, PSUs, Cases, CATALOG, findPart, CATEGORY_ORDER } from './catalog.mts';
import { PRESETS } from './presets.mts';
import { CPU_MATCHUPS } from './comparisons.mts';
import { BOARD_CPU_PAIRS, matchedCpusForBoard, matchedBoardsForCpu, isMatchedPair } from './boardCpuPairs.mts';
import { validateBuild, checkCandidate, motherboardsForCpu, cpusForMotherboard, totalPrice } from './compatibility.mts';
import { MATRIX_COLUMNS, columnCandidates, buildFromMotherboard, selectMatrixPart, matrixTotal } from './matrix.mts';
import { USED_CATALOG, USED_CATEGORY_ORDER } from './usedCatalog.mts';
import { USED_BOARD_CPU_PAIRS, isUsedMatchedPair, usedMatchedCpusForBoard, usedMatchedBoardsForCpu, usedPairNote } from './usedBoardCpuPairs.mts';
import { USED_RECOMMENDS } from './usedPresets.mts';
import {
  USED_COLUMNS, USED_CPU_MIN_BASE_GHZ, isUsedDailyReadyCpu,
  usedColumnCandidates, usedBuildFromMotherboard, usedSelectPart,
  usedValidateBuild, usedCheckCandidate, usedTotalPrice, usedCheapestOverallBuild,
  usedPlatformSummary, usedRecommendedPsuWattage,
} from './usedEngine.mts';

let failed = 0;
const assert = (cond, msg) => { if (!cond) { console.error('FAIL:', msg); failed++; } };

console.log('数据量：CPU', CPUs.length, '主板', Motherboards.length, '显卡', GPUs.length,
  '内存', RAMs.length, 'SSD', SSDs.length, '散热', Coolers.length, '电源', PSUs.length, '机箱', Cases.length);

// 1. 价格与 ID 唯一性
for (const [cat, list] of Object.entries(CATALOG)) {
  const ids = new Set();
  for (const p of list) {
    assert(!ids.has(p.id), cat + ' 重复 id: ' + p.id);
    ids.add(p.id);
    assert(p.price > 0, cat + ' 价格非正: ' + p.id);
    assert(findPart(p.id)?.id === p.id, cat + ' findPart 失败: ' + p.id);
  }
}

// 2. 预设整机全部合法
for (const preset of PRESETS) {
  for (const cat of CATEGORY_ORDER) {
    if (preset.parts[cat]) assert(preset.parts[cat].category === cat, preset.id + ' 分类错放: ' + cat);
  }
  const issues = validateBuild(preset.parts);
  const errors = issues.filter(i => i.level === 'error');
  assert(errors.length === 0, preset.id + ' 存在冲突: ' + errors.map(e => e.message).join(' | '));
  console.log('  预设 [' + preset.name + '] ¥' + totalPrice(preset.parts) +
    ' | ' + CATEGORY_ORDER.filter(c => preset.parts[c]).length + ' 件 | ' +
    (issues.length ? issues.map(i => '[' + i.level + '] ' + i.message).join('; ') : '全部兼容'));
}

// 3. 对标表 ID
for (const m of CPU_MATCHUPS) {
  assert(findPart(m.intelId)?.brand === 'Intel', '对标 Intel 无效: ' + m.intelId);
  assert(findPart(m.amdId)?.brand === 'AMD', '对标 AMD 无效: ' + m.amdId);
}

// 4. 平台适配
for (const cpu of CPUs) {
  const mbs = motherboardsForCpu(cpu, Motherboards);
  assert(mbs.length > 0, 'CPU 无兼容主板: ' + cpu.name);
  const rams = RAMs.filter(r => cpu.memorySupport.includes(r.memoryType) && mbs.some(m => m.memoryType === r.memoryType));
  const coolers = Coolers.filter(c => c.sockets.includes(cpu.socket) && c.tdpRatingW >= cpu.tdpW * 0.9);
  const psus = PSUs.filter(p => p.wattage >= Math.max(450, Math.ceil((cpu.tdpW * 1.3 + 80) / 50) * 50));
  // 至少存在一套完整可装机组合
  let solvable = false;
  for (const mb of mbs) {
    for (const ram of rams.filter(r => r.memoryType === mb.memoryType)) {
      for (const cooler of coolers) {
        for (const psu of psus) {
          for (const pcCase of Cases) {
            const build = { cpu, motherboard: mb, ram, cooler, psu, case: pcCase,
              gpu: cpu.igpu ? undefined : GPUs[0] };
            if (validateBuild(build).every(i => i.level !== 'error')) { solvable = true; break; }
          }
          if (solvable) break;
        }
        if (solvable) break;
      }
      if (solvable) break;
    }
    if (solvable) break;
  }
  assert(solvable, 'CPU 无法凑出完整合法配置: ' + cpu.name);
}
for (const mb of Motherboards) {
  assert(cpusForMotherboard(mb, CPUs).length > 0, '主板无兼容 CPU: ' + mb.name);
}

// 5. 反向冲突用例（校验引擎必须能识别）
const badSocket = { cpu: CPUs.find(c => c.id === 'cpu-i5-14600KF'), motherboard: Motherboards.find(m => m.id === 'mb-b850m-gaming') };
assert(checkCandidate('motherboard', badSocket.motherboard, badSocket).some(i => i.code === 'SOCKET_MISMATCH'), '未检出插槽冲突');
const badRam = { cpu: CPUs.find(c => c.id === 'cpu-r5-9600x'), motherboard: Motherboards.find(m => m.id === 'mb-b840m-gaming'), ram: RAMs.find(r => r.id === 'ram-d4-16-3200') };
assert(checkCandidate('ram', badRam.ram, badRam).some(i => i.code === 'RAM_MB_MISMATCH'), '未检出内存代际冲突');
const badNoGpu = { cpu: CPUs.find(c => c.id === 'cpu-i5-14600KF') };
assert(checkCandidate('cpu', badNoGpu.cpu, badNoGpu).some(i => i.code === 'NO_DISPLAY'), '未检出无核显点亮冲突');

// 5b. 板 U 匹配清单必须剔除「能插但压不住 / 微码不支持」的组合
const a620 = Motherboards.find(m => m.id === 'mb-a620m-b');
const r9 = CPUs.find(c => c.id === 'cpu-r9-9950x3d');
assert(checkCandidate('cpu', r9, { motherboard: a620 }).some(i => i.code === 'BOARD_CPU_UNSUPPORTED'), '未拦截 A620M + 9950X3D');
assert(!columnCandidates('cpu', buildFromMotherboard(a620)).some(x => x.part.id === r9.id), 'A620M CPU 列出现 9950X3D');
const h610 = Motherboards.find(m => m.id === 'mb-h610m-s-d4');
const i9 = CPUs.find(c => c.id === 'cpu-i9-14900KF');
assert(checkCandidate('cpu', i9, { motherboard: h610 }).some(i => i.code === 'BOARD_CPU_UNSUPPORTED'), '未拦截 H610M + 14900KF');
assert(!columnCandidates('cpu', buildFromMotherboard(h610)).some(x => x.part.id === i9.id), 'H610M CPU 列出现 14900KF');
const b550h = Motherboards.find(m => m.id === 'mb-b550m-h');
const r3400g = CPUs.find(c => c.id === 'cpu-r5-3400g');
assert(checkCandidate('cpu', r3400g, { motherboard: b550h }).some(i => i.code === 'GEN_UNSUPPORTED'), '未拦截 B550 + 3400G');
const okB850 = selectMatrixPart(buildFromMotherboard(Motherboards.find(m => m.id === 'mb-b850m-force')), 'cpu', CPUs.find(c => c.id === 'cpu-r5-9600x'));
assert(validateBuild(okB850).every(i => i.level !== 'error'), 'B850M + 9600X 误报冲突');

// 5c. 匹配清单自身完整性 + 预设板 U 组合必须在清单内
const seenPairs = new Set();
for (const pair of BOARD_CPU_PAIRS) {
  const key = pair.motherboardId + '|' + pair.cpuId;
  assert(!seenPairs.has(key), '匹配清单重复项: ' + key);
  seenPairs.add(key);
  const mb = Motherboards.find(m => m.id === pair.motherboardId);
  const cpu = CPUs.find(c => c.id === pair.cpuId);
  assert(!!mb, '匹配清单主板 ID 无效: ' + pair.motherboardId);
  assert(!!cpu, '匹配清单 CPU ID 无效: ' + pair.cpuId);
  if (!mb || !cpu) continue;
  assert(mb.socket === cpu.socket, '匹配清单插槽不符: ' + key);
  assert(mb.supportedGenerations.includes(cpu.generation), '匹配清单代际不符: ' + key);
  assert(cpu.memorySupport.includes(mb.memoryType), '匹配清单内存代际不符: ' + key);
  assert(!mb.maxCpuTdpW || cpu.tdpW <= mb.maxCpuTdpW, '匹配清单供电超限: ' + key + ' (' + cpu.tdpW + 'W > ' + mb.maxCpuTdpW + 'W)');
  assert(isMatchedPair(mb.id, cpu.id), '匹配清单查询失败: ' + key);
}
for (const mb of Motherboards) assert(matchedCpusForBoard(mb.id).length > 0, '主板无匹配 CPU: ' + mb.name);
for (const cpu of CPUs) assert(matchedBoardsForCpu(cpu.id).length > 0, 'CPU 无匹配主板: ' + cpu.name);
for (const preset of PRESETS) {
  assert(isMatchedPair(preset.parts.motherboard?.id, preset.parts.cpu?.id), '预设板 U 组合不在匹配清单: ' + preset.id);
}
console.log('  板 U 匹配清单：' + BOARD_CPU_PAIRS.length + ' 组，全部通过插槽/代际/内存/供电交叉校验');

// 6. 主板核心矩阵引擎自检：23 块主板逐块生成 0 冲突完整配置、各列升序、逐 CPU 切换合法
let matrixChecks = 0;
for (const mb of Motherboards) {
  const build = buildFromMotherboard(mb);
  assert(build.motherboard?.id === mb.id, '矩阵起始主板丢失: ' + mb.name);
  for (const cat of MATRIX_COLUMNS) {
    assert(!!build[cat] || cat === 'gpu', '矩阵未配齐: ' + mb.name + ' / ' + cat);
  }
  const errs = validateBuild(build).filter(i => i.level === 'error');
  assert(errs.length === 0, '矩阵最低价组合冲突: ' + mb.name + ' → ' + errs.map(e => e.message).join(' | '));
  assert(matrixTotal(build) === totalPrice(build), '矩阵合计与基础合计不一致: ' + mb.name);

  const cpuColumn = columnCandidates('cpu', build).map(x => x.part.id);
  assert(JSON.stringify(cpuColumn) === JSON.stringify(matchedCpusForBoard(mb.id).map(c => c.id)),
    'CPU 列与匹配清单不一致: ' + mb.name);

  for (const cat of MATRIX_COLUMNS) {
    const list = columnCandidates(cat, build);
    assert(list.length > 0, '矩阵候选为空: ' + mb.name + ' / ' + cat);
    for (let i = 1; i < list.length; i++) {
      assert(list[i].part.price >= list[i - 1].part.price, '矩阵未按价格升序: ' + mb.name + ' / ' + cat);
    }
    // 逐项切换验证 0 error
    for (const { part } of list) {
      const next = selectMatrixPart(build, cat, part);
      const e = validateBuild(next).filter(i => i.level === 'error');
      assert(e.length === 0, '切换后冲突: ' + mb.name + ' / ' + cat + ' / ' + part.name + ' → ' + e.map(x => x.message).join(' | '));
      matrixChecks++;
    }
  }
}
// 7. 跨插槽换板级联：AM5/DDR5 → LGA1700/DDR4，CPU 与内存应自动切换且合法
const am5 = Motherboards.find(m => m.id === 'mb-b850m-force');
const d4 = Motherboards.find(m => m.id === 'mb-b760m-f-d4');
const switched = selectMatrixPart(buildFromMotherboard(am5), 'motherboard', d4);
assert(switched.motherboard?.id === d4.id, '换板后主板被错误剔除');
assert(switched.cpu?.socket === 'LGA1700', '换板后 CPU 未级联切换');
assert(switched.ram?.memoryType === 'DDR4', '换板后内存未级联切换');
assert(validateBuild(switched).every(i => i.level !== 'error'), '换板级联后仍有冲突');
// 第 1 列主板必须全量可选（不得被当前 CPU/内存反向过滤）
for (const base of [buildFromMotherboard(am5), switched, buildFromMotherboard(Motherboards.find(m => m.id === 'mb-a520m-k'))]) {
  const mbList = columnCandidates('motherboard', base).map(x => x.part.id);
  assert(mbList.length === Motherboards.length, '主板主线列被反向过滤: ' + mbList.length + '/' + Motherboards.length);
}
// 逐块主板从默认 AM5 配置切换，均应成功且 CPU 列同步切为该板匹配清单
for (const target of Motherboards) {
  const next = selectMatrixPart(buildFromMotherboard(am5), 'motherboard', target);
  assert(next.motherboard?.id === target.id, '换板失败: ' + target.name);
  assert(isMatchedPair(next.motherboard?.id, next.cpu?.id), '换板后 CPU 不在匹配清单: ' + target.name);
  assert(validateBuild(next).every(i => i.level !== 'error'), '换板后存在冲突: ' + target.name);
  assert(JSON.stringify(columnCandidates('cpu', next).map(x => x.part.id)) === JSON.stringify(matchedCpusForBoard(target.id).map(c => c.id)),
    '换板后 CPU 列未刷新为匹配清单: ' + target.name);
}
console.log('  主板切换级联：23 块主板从 AM5 平台逐块切换，CPU 列与匹配清单同步且 0 冲突');
console.log('  主板核心矩阵：23 块主板 × 8 列，逐项切换校验 ' + matrixChecks + ' 次全部通过');

// 8. 二手行情库自检：真实区间、匹配清单、逐板逐列切换、极限省钱方案
console.log('\\n--- 二手行情库自检 ---');
console.log('  二手数据量：' + USED_CATEGORY_ORDER.map(c => c + ' ' + USED_CATALOG[c].length).join(' / '));
for (const cat of USED_CATEGORY_ORDER) {
  const ids = new Set();
  for (const p of USED_CATALOG[cat]) {
    assert(!ids.has(p.id), '二手重复 id: ' + p.id);
    ids.add(p.id);
    assert(cat === 'cooler' ? p.price >= 0 : p.price > 0, '二手价格非正: ' + p.id);
    assert(!!p.used && p.used.low <= p.price && p.price <= p.used.high,
      '二手价格不在声称区间内: ' + p.id + ' (' + p.price + ' not in ' + p.used?.low + '~' + p.used?.high + ')');
    assert(!!p.used.sample, '二手缺少采样来源: ' + p.id);
  }
}
// 二手板 U 匹配清单交叉校验
const seenUsed = new Set();
for (const pair of USED_BOARD_CPU_PAIRS) {
  const key = pair.motherboardId + '|' + pair.cpuId;
  assert(!seenUsed.has(key), '二手匹配清单重复: ' + key);
  seenUsed.add(key);
  const mb = USED_CATALOG.motherboard.find(m => m.id === pair.motherboardId);
  const cpu = USED_CATALOG.cpu.find(c => c.id === pair.cpuId);
  assert(!!mb, '二手匹配清单主板无效: ' + pair.motherboardId);
  assert(!!cpu, '二手匹配清单 CPU 无效: ' + pair.cpuId);
  if (!mb || !cpu) continue;
  assert(mb.socket === cpu.socket, '二手匹配插槽不符: ' + key);
  assert(mb.supportedGenerations.includes(cpu.generation), '二手匹配代际不符: ' + key);
  assert(cpu.memorySupport.includes(mb.memoryType), '二手匹配内存代际不符: ' + key);
  assert(cpu.tdpW <= (mb.maxCpuTdpW ?? Infinity), '二手匹配供电超限: ' + key);
  assert(isUsedMatchedPair(mb.id, cpu.id), '二手匹配查询失败: ' + key);
  // 不含洋垃圾 CPU（Xeon / E3 / ES / QS）
  assert(!/Xeon|E3-|E5-|ES|QS|工程/i.test(cpu.name), '二手 CPU 含洋垃圾: ' + cpu.name);
}
for (const mb of USED_CATALOG.motherboard) {
  assert(usedMatchedCpusForBoard(mb.id).length > 0, '二手主板无匹配 CPU: ' + mb.name);
}
console.log('  二手板 U 匹配清单：' + USED_BOARD_CPU_PAIRS.length + ' 组，全部通过插槽/代际/内存/供电/非洋垃圾校验');
for (const rec of USED_RECOMMENDS) {
  const e = usedValidateBuild(rec.parts).filter(i => i.level === 'error');
  assert(e.length === 0, '二手推荐档存在冲突: ' + rec.name + ' → ' + e.map(x => x.message).join(' | '));
  console.log('  推荐 [' + rec.name + '] ¥' + usedTotalPrice(rec.parts));
}

// 二手反向冲突用例
const h81 = USED_CATALOG.motherboard.find(m => m.id === 'u-mb-h81m');
const i12600 = USED_CATALOG.cpu.find(c => c.id === 'u-cpu-i5-12600kf');
const nvme = USED_CATALOG.ssd.find(s => s.id === 'u-ssd-1t-nvme');
assert(usedCheckCandidate('cpu', i12600, { motherboard: h81 }).some(i => i.code === 'SOCKET_MISMATCH'), '二手未检出跨插槽冲突');
assert(usedCheckCandidate('ssd', nvme, { motherboard: h81 }).some(i => i.code === 'SSD_NO_M2'), '二手未检出 H81 无 M.2 冲突');
const b760xd5 = USED_CATALOG.motherboard.find(m => m.id === 'u-mb-b760m-x-d5');
assert(usedCheckCandidate('cpu', i12600, { motherboard: b760xd5 }).some(i => i.code === 'USED_BOARD_CPU_UNSUPPORTED'),
  '二手未拦截 B760M-X D5 + 12600KF 供电不足');

let usedChecks = 0;
for (const mb of USED_CATALOG.motherboard) {
  const build = usedBuildFromMotherboard(mb);
  assert(build.motherboard?.id === mb.id, '二手矩阵起始主板丢失: ' + mb.name);
  for (const cat of USED_COLUMNS) assert(!!build[cat] || cat === 'gpu', '二手矩阵未配齐: ' + mb.name + ' / ' + cat);
  const errs = usedValidateBuild(build).filter(i => i.level === 'error');
  assert(errs.length === 0, '二手最低价组合冲突: ' + mb.name + ' → ' + errs.map(e => e.message).join(' | '));
  assert(usedTotalPrice(build) === USED_COLUMNS.reduce((s, c) => s + (build[c]?.price ?? 0), 0), '二手合计不一致: ' + mb.name);
  const cpuColumn = usedColumnCandidates('cpu', build).map(x => x.part.id);
  assert(JSON.stringify(cpuColumn) === JSON.stringify(usedMatchedCpusForBoard(mb.id).map(c => c.id)),
    '二手 CPU 列与匹配清单不一致: ' + mb.name);

  for (const cat of USED_COLUMNS) {
    const list = usedColumnCandidates(cat, build);
    assert(list.length > 0, '二手候选为空: ' + mb.name + ' / ' + cat);
    for (let i = 1; i < list.length; i++) {
      assert(list[i].part.price >= list[i - 1].part.price, '二手矩阵未按价格升序: ' + mb.name + ' / ' + cat);
    }
    for (const { part } of list) {
      const next = usedSelectPart(build, cat, part);
      const e = usedValidateBuild(next).filter(i => i.level === 'error');
      assert(e.length === 0, '二手切换后冲突: ' + mb.name + ' / ' + cat + ' / ' + part.name + ' → ' + e.map(x => x.message).join(' | '));
      usedChecks++;
    }
  }
  // 主板列恒全量
  assert(usedColumnCandidates('motherboard', build).length === USED_CATALOG.motherboard.length,
    '二手主板列被反向过滤: ' + mb.name);
}
// 跨插槽换板级联：DDR3 1150 → DDR4 1700
const from1150 = usedBuildFromMotherboard(h81);
const to1700 = usedSelectPart(from1150, 'motherboard', USED_CATALOG.motherboard.find(m => m.id === 'u-mb-b760m-a-d4'));
assert(to1700.motherboard?.id === 'u-mb-b760m-a-d4', '二手换板后主板被剔除');
assert(to1700.cpu?.socket === 'LGA1700', '二手换板后 CPU 未级联');
assert(to1700.ram?.memoryType === 'DDR4', '二手换板后内存未级联');
assert(usedValidateBuild(to1700).every(i => i.level !== 'error'), '二手换板后仍有冲突');

const cheapest = usedCheapestOverallBuild();
assert(usedValidateBuild(cheapest).every(i => i.level !== 'error'), '极限省钱方案存在冲突');
console.log('  二手矩阵：' + USED_CATALOG.motherboard.length + ' 块主板 × 8 列，逐项切换校验 ' + usedChecks + ' 次全部通过');
console.log('  极限省钱整机：¥' + usedTotalPrice(cheapest) + ' | ' +
  USED_COLUMNS.map(c => cheapest[c]?.name ?? '核显点亮').join(' + '));
console.log('  平台总账：' + usedPlatformSummary().map(x => x.memoryType + ' ¥' + x.total).join(' · '));

// 8c. 覆盖度与 CPU 硬门槛：2014 年后主流平台 + 基础主频 ≥2.5GHz + 办公/LOL/CF 达标
const usedChipsets = new Set(USED_CATALOG.motherboard.map(m => m.chipset));
const usedSockets = new Set(USED_CATALOG.motherboard.map(m => m.socket));
const usedGenerations = new Set(USED_CATALOG.cpu.map(c => c.generation));
assert(usedChipsets.size >= 28, '二手主板芯片组覆盖不足: ' + usedChipsets.size);
assert(usedSockets.size >= 6, '二手主板插槽覆盖不足: ' + usedSockets.size);
for (const g of ['4th','6th','7th','8th','9th','10th','11th','12th','13th','14th','Zen1','Zen+','Zen2','Zen3','Zen4','Zen5']) {
  assert(usedGenerations.has(g), '二手 CPU 缺少常用代际: ' + g);
}
for (const c of USED_CATALOG.cpu) {
  assert((c.baseGhz ?? 0) >= USED_CPU_MIN_BASE_GHZ, '二手 CPU 基础主频不达标: ' + c.name);
  assert(c.threads >= 4, '二手 CPU 线程数不足: ' + c.name);
  assert(isUsedDailyReadyCpu(c), '二手 CPU 未通过办公/网游达标判定: ' + c.name);
  assert(usedMatchedBoardsForCpu(c.id).length > 0, '二手 CPU 无匹配主板: ' + c.name);
}
assert(USED_RECOMMENDS.every(r => isUsedDailyReadyCpu(r.parts.cpu)), '推荐档含不达标 CPU');
assert(isUsedDailyReadyCpu(cheapest.cpu), '极限省钱方案含不达标 CPU');
console.log('  覆盖度与门槛：' + usedSockets.size + ' 大插槽 / ' + usedChipsets.size + ' 个芯片组 / ' +
  USED_CATALOG.cpu.length + ' 颗 CPU（全部基频 ≥' + USED_CPU_MIN_BASE_GHZ + 'GHz、≥4 线程、办公/LOL/CF 达标）');

console.log(failed === 0 ? '\\n✅ 全部校验通过' : '\\n❌ 失败 ' + failed + ' 项');
process.exit(failed ? 1 : 0);
`;

fs.writeFileSync(path.join(outDir, 'run.mts'), runner);
const mod = await import(pathToFileURL(path.join(outDir, 'run.mts')).href);
void mod;
