'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, Check, Cpu, CircuitBoard, MemoryStick, Monitor, HardDrive,
  Zap, Fan, Box, Copy, Download, RotateCcw, Search, AlertTriangle,
  Table2, Sparkles, X, Info, SlidersHorizontal, ShieldAlert,
} from 'lucide-react';
import type { Build, Category, Part } from '@/lib/types';
import {
  USED_CATALOG, USED_CATEGORY_META, USED_PRICE_DATE,
  type UsedPart,
} from '@/data/usedCatalog';
import { usedPairNote, USED_BOARD_CPU_PAIRS } from '@/data/usedBoardCpuPairs';
import { USED_RECOMMENDS } from '@/data/usedPresets';
import {
  USED_COLUMNS, USED_TITLES, USED_CPU_MIN_BASE_GHZ, isUsedDailyReadyCpu,
  usedColumnCandidates, usedCpuHasIgpu,
  usedPlatformSummary, usedRecommendedPsuWattage, usedResolveBuild,
  usedSelectPart, usedSpecLine, usedTotalPrice, usedValidateBuild,
} from '@/lib/usedEngine';

const ICONS: Record<Category, typeof Cpu> = {
  motherboard: CircuitBoard,
  cpu: Cpu,
  ram: MemoryStick,
  gpu: Monitor,
  ssd: HardDrive,
  psu: Zap,
  cooler: Fan,
  case: Box,
};

const yen = (n: number) => `¥${n.toLocaleString('zh-CN')}`;

export function UsedBuilder({ initialMb, initialPreset }: { initialMb?: string; initialPreset?: string }) {
  const [build, setBuild] = useState<Build>(() => {
    const preset = USED_RECOMMENDS.find((p) => p.id === initialPreset);
    if (preset) return usedResolveBuild(preset.parts);
    const mb = (USED_CATALOG.motherboard.find((m) => m.id === initialMb)
      ?? USED_CATALOG.motherboard.find((m) => m.id === 'u-mb-h81m')
      ?? USED_CATALOG.motherboard[0]) as UsedPart<Extract<Part, { category: 'motherboard' }>>;
    return usedResolveBuild({ motherboard: mb });
  });
  const [autoFill, setAutoFill] = useState(true);
  const [overrides, setOverrides] = useState<Partial<Record<Category, number>>>({});
  const [showDetail, setShowDetail] = useState(false);
  const [copied, setCopied] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [filter, setFilter] = useState({ socket: '', memoryType: '', formFactor: '', keyword: '' });
  const [igpuOnly, setIgpuOnly] = useState(false);
  const colRefs = useRef<Partial<Record<Category, HTMLDivElement | null>>>({});
  const boardCount = USED_CATALOG.motherboard.length;
  const chipsetCount = new Set(USED_CATALOG.motherboard.map((m) => (m as UsedPart<Extract<Part, { category: 'motherboard' }>>).chipset)).size;
  const cpuCount = USED_CATALOG.cpu.filter((c) => isUsedDailyReadyCpu(c as UsedPart<Extract<Part, { category: 'cpu' }>>)).length;

  const candidates = useMemo(() => {
    const map = {} as Record<Category, ReturnType<typeof usedColumnCandidates>>;
    for (const cat of USED_COLUMNS) map[cat] = usedColumnCandidates(cat, build);
    if (igpuOnly) {
      map.cpu = map.cpu.filter(({ part }) => (part as UsedPart<Extract<Part, { category: 'cpu' }>>).igpu !== null);
    }
    return map;
  }, [build, igpuOnly]);

  const issues = useMemo(() => usedValidateBuild(build), [build]);
  const errors = issues.filter((i) => i.level === 'error');
  const warnings = issues.filter((i) => i.level === 'warning');
  const total = usedTotalPrice(build, overrides);
  const hasIgpu = usedCpuHasIgpu(build);
  const psuNeed = usedRecommendedPsuWattage(build);
  const platform = useMemo(() => usedPlatformSummary(), []);

  const boardCandidates = useMemo(() => {
    const kw = filter.keyword.trim().toLowerCase();
    return candidates.motherboard.filter(({ part }) => {
      const m = part as UsedPart<Extract<Part, { category: 'motherboard' }>>;
      if (filter.socket && m.socket !== filter.socket) return false;
      if (filter.memoryType && m.memoryType !== filter.memoryType) return false;
      if (filter.formFactor && m.formFactor !== filter.formFactor) return false;
      if (kw && !`${m.brand} ${m.name} ${m.chipset}`.toLowerCase().includes(kw)) return false;
      return true;
    });
  }, [candidates.motherboard, filter]);

  const choose = (category: Category, part?: Part) => {
    const next = usedSelectPart(build, category, part, autoFill);
    setBuild(next);
    setBanner(null);
  };

  const loadRecommend = (id: string) => {
    const rec = USED_RECOMMENDS.find((p) => p.id === id);
    if (!rec) return;
    setBuild(usedResolveBuild(rec.parts));
    setOverrides({});
    setBanner(`已载入二手推荐：${rec.name} — ${rec.subtitle}`);
  };

  const loadPlatform = (memoryType: string) => {
    const item = platform.find((x) => x.memoryType === memoryType);
    if (!item) return;
    setBuild(item.build);
    setOverrides({});
    setBanner(`已载入 ${memoryType} 平台最低价合法整机：${yen(item.total)}`);
  };

  const clearAll = () => {
    setBuild({});
    setOverrides({});
    setBanner('已清空，请先从第一列选择二手主板');
  };

  const autoCheapest = () => {
    if (!build.motherboard) return;
    setBuild(usedResolveBuild({ motherboard: build.motherboard }, true));
    setOverrides({});
    setBanner('已按当前主板的二手最低成交价自动配齐后续全部兼容配件');
  };

  const copyList = async () => {
    const lines = [
      'DIY 主机报价单（全二手 · 主板核心联动）',
      `二手成交价采集日期：${USED_PRICE_DATE}`,
      '---',
      ...USED_COLUMNS.map((cat, i) => {
        const p = build[cat];
        const up = p as UsedPart | undefined;
        return `${String(i + 1).padStart(2, '0')} ${USED_CATEGORY_META[cat].short}：${p ? `${p.brand} ${p.name}` : '不配（核显点亮）'}  ${yen(overrides[cat] ?? p?.price ?? 0)}${up ? `（区间 ¥${up.used.low}~${up.used.high}）` : ''}`;
      }),
      '---',
      `合计：${yen(total)}`,
      '提示：全部为二手无保/店保件，CPU/显卡/硬盘/电源请按验机清单逐项核对',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setBanner('复制失败，请使用「导出 CSV」');
    }
  };

  const exportCsv = () => {
    const rows = [
      ['序号', '类别', '品牌', '二手型号', '关键规格', '成交中位价(元)', '区间低', '区间高', '采样口径', '验机提示'],
      ...USED_COLUMNS.map((cat, i) => {
        const raw = build[cat] as UsedPart | undefined;
        return [
          String(i + 1), USED_CATEGORY_META[cat].short, raw?.brand ?? '-',
          raw?.name ?? '不配独显（CPU 核显）', raw ? usedSpecLine(raw) : '-',
          String(overrides[cat] ?? raw?.price ?? 0),
          String(raw?.used.low ?? ''), String(raw?.used.high ?? ''),
          raw?.used.sample ?? '', raw?.used.risk ?? '',
        ];
      }),
      ['', '', '', '合计', '', String(total)],
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `全二手DIY装机报价_${USED_PRICE_DATE}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-28">
      {/* 顶部控制区 */}
      <div className="bg-[#0b1220] text-white border-b border-slate-700/60">
        <div className="max-w-[1920px] mx-auto px-4 md:px-6 py-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="w-1.5 h-6 rounded bg-red-500" />
                <h1 className="text-xl font-bold tracking-tight">全二手省钱装机 · 主板核心矩阵</h1>
                <span className="chip bg-red-500/20 text-red-300 border border-red-500/30">全部二手成交价</span>
                <span className="chip bg-white/10 text-slate-300">8 列接口硬校验</span>
              </div>
              <p className="text-xs text-slate-400 mt-1.5">
                先选二手主板 → 第 2 列只呈现该板已核对可装的常用 CPU（标注核显）→ 后续各列按接口兼容过滤，全部按二手成交中位价从低到高排列
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
                <span className="chip bg-white/10 text-slate-200">2014 年后 · {boardCount} 块主板 / {chipsetCount} 个芯片组</span>
                <span className="chip bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  CPU 基础主频 ≥ {USED_CPU_MIN_BASE_GHZ}GHz · {cpuCount} 款常用 U · 办公 / LOL / CF 达标
                </span>
                <span className="chip bg-white/10 text-slate-300">{USED_BOARD_CPU_PAIRS.length} 组已核对板 U 组合</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/used-guide" className="btn bg-white/10 hover:bg-white/20 text-white text-xs">
                <ShieldAlert size={14} /> 行情口径与验机
              </Link>
              <label className="flex items-center gap-2 text-xs bg-white/5 border border-white/15 rounded-lg px-2.5 py-1.5 cursor-pointer select-none">
                <input type="checkbox" checked={autoFill} onChange={(e) => setAutoFill(e.target.checked)} className="accent-red-500" />
                <span>自动配齐最低价</span>
              </label>
              <button onClick={autoCheapest} disabled={!build.motherboard}
                className="btn bg-red-600 hover:bg-red-700 text-white text-xs disabled:opacity-40">
                <Sparkles size={14} /> 当前主板最低价
              </button>
              <button onClick={clearAll} className="btn bg-white/10 hover:bg-white/20 text-white text-xs">
                <RotateCcw size={14} /> 清空
              </button>
              <Link href="/new" className="btn bg-white/10 hover:bg-white/20 text-white text-xs">全新价版 →</Link>
            </div>
          </div>

          {/* 平台总账对比：内存/存储高价下的核心结论 */}
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
            {platform.map((p, idx) => {
              const mb = p.build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>;
              const cpu = p.build.cpu as UsedPart<Extract<Part, { category: 'cpu' }>>;
              const ram = p.build.ram as UsedPart<Extract<Part, { category: 'ram' }>>;
              const platformCore = mb.price + cpu.price + ram.price;
              return (
                <button key={p.memoryType} onClick={() => loadPlatform(p.memoryType)}
                  className={`text-left rounded-lg border px-3 py-2 transition-colors ${
                    idx === 0
                      ? 'bg-red-950/40 border-red-500/50 hover:bg-red-950/60'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-red-400' : 'bg-blue-400'}`} />
                      {p.memoryType} 平台总账
                      {idx === 0 && <span className="chip bg-red-500/20 text-red-300">最省钱</span>}
                    </span>
                    <span className="text-sm font-bold text-red-400 num">{yen(p.total)} 起</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 num">
                    板+U+内存 <b className="text-slate-200">{yen(platformCore)}</b> · {mb.chipset} {cpu.name.replace(/^酷睿 |^锐龙 /, '')} · {ram.modules}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 当前主板 + 筛选 + 推荐档 */}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white/5 border border-blue-500/40 rounded-lg px-3 py-1.5 text-xs">
              <CircuitBoard size={15} className="text-blue-400 shrink-0" />
              <span className="text-slate-400">当前主板</span>
              {build.motherboard ? (
                <>
                  <span className="font-semibold text-white">{build.motherboard.brand} {build.motherboard.name}</span>
                  <span className="text-slate-400">
                    {(build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>).socket} ·
                    {' '}{(build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>).memoryType} ·
                    {' '}{(build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>).powerPhase} 供电
                  </span>
                  <span className="text-red-400 font-semibold num">{yen(overrides.motherboard ?? build.motherboard.price)}</span>
                </>
              ) : <span className="text-amber-300">未选择，请点第一列</span>}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <SlidersHorizontal size={14} className="text-slate-400 mr-0.5" />
              <select value={filter.socket} onChange={(e) => setFilter({ ...filter, socket: e.target.value })}
                className="bg-white/10 border border-white/15 rounded-md px-2 py-1 text-white outline-none">
                <option value="">全部插槽</option>
                {['LGA1150', 'LGA1151', 'LGA1200', 'LGA1700', 'AM4', 'AM5'].map((s) => <option key={s} value={s} className="text-slate-900">{s}</option>)}
              </select>
              <select value={filter.memoryType} onChange={(e) => setFilter({ ...filter, memoryType: e.target.value })}
                className="bg-white/10 border border-white/15 rounded-md px-2 py-1 text-white outline-none">
                <option value="">全部内存</option>
                {['DDR3', 'DDR4', 'DDR5'].map((s) => <option key={s} value={s} className="text-slate-900">{s}</option>)}
              </select>
              <label className="flex items-center gap-1 cursor-pointer select-none bg-white/5 border border-white/15 rounded-md px-2 py-1">
                <input type="checkbox" checked={igpuOnly} onChange={(e) => setIgpuOnly(e.target.checked)}
                  className="accent-red-500" />
                <span>仅看带核显 U</span>
              </label>
              <select value={filter.formFactor} onChange={(e) => setFilter({ ...filter, formFactor: e.target.value })}
                className="bg-white/10 border border-white/15 rounded-md px-2 py-1 text-white outline-none">
                <option value="">全部板型</option>
                {['ATX', 'M-ATX', 'ITX'].map((s) => <option key={s} value={s} className="text-slate-900">{s}</option>)}
              </select>
              <div className="relative">
                <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={filter.keyword} onChange={(e) => setFilter({ ...filter, keyword: e.target.value })}
                  placeholder="搜二手板" className="bg-white/10 border border-white/15 rounded-md pl-7 pr-2 py-1 text-white placeholder:text-slate-400 outline-none w-28" />
              </div>
              {(filter.socket || filter.memoryType || filter.formFactor || filter.keyword) && (
                <button onClick={() => setFilter({ socket: '', memoryType: '', formFactor: '', keyword: '' })}
                  className="text-slate-400 hover:text-white" title="清除筛选"><X size={14} /></button>
              )}
            </div>

            <div className="flex items-center gap-1.5 ml-auto flex-wrap">
              <span className="text-xs text-slate-400">省钱档：</span>
              {USED_RECOMMENDS.map((p) => (
                <button key={p.id} onClick={() => loadRecommend(p.id)} title={`${p.name} · ${p.subtitle}`}
                  className="px-2 py-1 rounded-md text-[11px] bg-white/10 hover:bg-red-700 text-slate-200 transition-colors">
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {banner && (
        <div className="max-w-[1920px] mx-auto px-4 md:px-6 mt-3">
          <div className="flex items-center justify-between bg-blue-50 border border-blue-200 text-blue-800 text-xs rounded-lg px-3 py-2">
            <span className="flex items-center gap-1.5"><Info size={14} /> {banner}</span>
            <button onClick={() => setBanner(null)}><X size={14} /></button>
          </div>
        </div>
      )}

      {/* 8 列二手矩阵 */}
      <div className="max-w-[1920px] mx-auto px-4 md:px-6 mt-4">
        <div className="flex items-center justify-between mb-2 text-xs text-slate-500 flex-wrap gap-2">
          <span>横向滚动查看全部 8 列 · 显示二手成交中位价与合理区间 · 鼠标悬停查看采样来源与验机提示</span>
          <span className="num">二手成交价采集 {USED_PRICE_DATE} · 实际以当日闲鱼成交为准</span>
        </div>

        <div className="overflow-x-auto pb-3 -mx-1 px-1">
          <div className="flex items-stretch gap-1 min-w-max">
            {USED_COLUMNS.map((cat, colIdx) => {
              const Icon = ICONS[cat];
              const list = cat === 'motherboard' ? boardCandidates : candidates[cat];
              const picked = build[cat];
              const minP = list.length ? list[0].part.price : 0;
              const maxP = list.length ? list[list.length - 1].part.price : 0;
              const showNoGpuRow = cat === 'gpu' && hasIgpu;

              return (
                <div key={cat} className="flex items-stretch">
                  <div ref={(el) => { colRefs.current[cat] = el; }}
                    className={`w-[264px] shrink-0 rounded-xl border bg-white shadow-sm flex flex-col ${
                      picked || cat === 'gpu' ? 'border-blue-300 ring-1 ring-blue-100' : 'border-slate-200'
                    }`}>
                    <div className="px-3 pt-3 pb-2 border-b border-slate-100 bg-slate-50/80 rounded-t-xl">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-[#0b1220] text-white text-[10px] font-bold flex items-center justify-center shrink-0 num">
                            {String(colIdx + 1).padStart(2, '0')}
                          </span>
                          <Icon size={15} className="text-blue-700 shrink-0" />
                          <span className="font-bold text-sm text-slate-900 truncate">{USED_TITLES[cat].title}</span>
                        </div>
                        {picked && <Check size={15} className="text-red-600 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 leading-tight">{USED_TITLES[cat].subtitle}</div>
                      <div className="flex items-center justify-between mt-2 text-[11px]">
                        <span className="text-slate-500 num">
                          {cat === 'motherboard' ? `${list.length} 款主板可选` : `${list.length} 款兼容`}
                        </span>
                        <span className="text-slate-500 num">
                          {list.length ? `${yen(minP)} ~ ${yen(maxP)}` : '—'} <span className="text-red-500">↑升序</span>
                        </span>
                      </div>
                      {cat === 'psu' && build.cpu && (
                        <div className="mt-1.5 text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1 num">
                          当前组合建议电源 ≥ {psuNeed}W
                        </div>
                      )}
                      {cat === 'cpu' && build.motherboard && (
                        <div className="mt-1.5 text-[10px] text-blue-700 bg-blue-50 border border-blue-100 rounded px-2 py-1.5 leading-tight">
                          <div>
                            {(build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>).socket} ·
                            {' '}已核对匹配清单 {list.length} 款（插上即用、供电压得住）
                          </div>
                          <div className="mt-0.5 text-emerald-700">全部基频 ≥{USED_CPU_MIN_BASE_GHZ}GHz · 办公/LOL/CF 达标</div>
                          <div className="flex items-center justify-between gap-1 mt-1 num">
                            <span>供电 ≤ {(build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>).maxCpuTdpW}W</span>
                            <Link href="/used-guide" className="text-blue-700 hover:underline">核对依据 →</Link>
                          </div>
                          {build.cpu && usedPairNote(build.motherboard.id, build.cpu.id) && (
                            <div className="mt-1 text-amber-800">{usedPairNote(build.motherboard.id, build.cpu.id)}</div>
                          )}
                        </div>
                      )}
                      {cat === 'ram' && build.motherboard && (
                        <div className="mt-1.5 text-[10px] text-blue-700 bg-blue-50 border border-blue-100 rounded px-2 py-1">
                          可用形式：{(build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>).memoryType} · 仅 Non-ECC UDIMM
                        </div>
                      )}
                    </div>

                    <div className="p-2 space-y-1.5 max-h-[520px] overflow-y-auto flex-1">
                      {showNoGpuRow && (
                        <button onClick={() => choose('gpu', undefined)}
                          className={`w-full text-left rounded-lg border px-2.5 py-2 transition-all ${
                            !picked ? 'border-red-500 bg-red-50 ring-1 ring-red-200' : 'border-dashed border-slate-200 hover:border-red-300 bg-slate-50/60'
                          }`}>
                          <div className="flex items-start justify-between gap-1">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-800">不配独显 · 核显点亮</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                使用 {(build.cpu as Extract<Part, { category: 'cpu' }>).igpu} 核显
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-sm font-bold text-red-600 num">¥0</div>
                              {!picked && <div className="text-[10px] text-red-600 font-medium">已选</div>}
                            </div>
                          </div>
                        </button>
                      )}

                      {list.map(({ part, notes }) => {
                        const up = part as UsedPart;
                        const active = picked?.id === part.id;
                        const price = overrides[cat] ?? part.price;
                        const cpuPart = cat === 'cpu' ? (part as UsedPart<Extract<Part, { category: 'cpu' }>>) : null;
                        return (
                          <button key={part.id} onClick={() => choose(cat, part)}
                            title={`采样：${up.used.sample}${up.used.risk ? `\n验机：${up.used.risk}` : ''}`}
                            className={`w-full text-left rounded-lg border px-2.5 py-2 transition-all ${
                              active
                                ? 'border-red-500 bg-red-50/70 ring-1 ring-red-200 shadow-sm'
                                : 'border-slate-200 hover:border-blue-400 hover:bg-blue-50/30'
                            }`}>
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="min-w-0">
                                <div className="text-[10px] text-slate-400 leading-none">{part.brand}</div>
                                <div className={`text-xs font-semibold mt-0.5 leading-snug line-clamp-2 ${active ? 'text-red-800' : 'text-slate-800'}`}>
                                  {part.name}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-sm font-bold text-red-600 num leading-none mt-0.5">{yen(price)}</div>
                                <div className="text-[10px] text-slate-400 num mt-1">¥{up.used.low}~{up.used.high}</div>
                              </div>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-1.5 leading-tight">{usedSpecLine(part)}</div>
                            {cpuPart && (
                              <div className="mt-1.5 flex flex-wrap gap-1">
                                {cpuPart.igpu ? (
                                  <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    带核显 · {cpuPart.igpu}
                                  </span>
                                ) : (
                                  <span className="chip bg-amber-50 text-amber-700 border border-amber-200">
                                    无核显 · 必配独显
                                  </span>
                                )}
                                {isUsedDailyReadyCpu(cpuPart) && (
                                  <span className="chip bg-blue-50 text-blue-700 border border-blue-200">
                                    基频 {cpuPart.baseGhz ?? cpuPart.boostGhz}GHz · 办公/网游达标
                                  </span>
                                )}
                              </div>
                            )}
                            {part.highlight && (
                              <div className="text-[10px] text-blue-600 mt-1 truncate">{part.highlight}</div>
                            )}
                            {notes.length > 0 && (
                              <div className="text-[10px] text-amber-700 bg-amber-50 rounded px-1.5 py-1 mt-1.5 leading-tight flex gap-1">
                                <AlertTriangle size={11} className="shrink-0 mt-0.5" />
                                <span>{notes[0]}</span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                      {list.length === 0 && (
                        <div className="text-xs text-slate-400 text-center py-8 px-2">暂无兼容型号<br />请先选择前置配件</div>
                      )}
                    </div>
                  </div>
                  {colIdx < USED_COLUMNS.length - 1 && (
                    <div className="flex items-center justify-center w-6 shrink-0">
                      <ArrowRight size={16} className="text-slate-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 明细 / 改价面板 */}
      {showDetail && (
        <div className="max-w-[1920px] mx-auto px-4 md:px-6 mt-4">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Table2 size={16} className="text-blue-700" /> 全二手报价明细（可直接改成交价，实时重算）
              </div>
              <div className="flex items-center gap-2">
                {Object.keys(overrides).length > 0 && (
                  <button onClick={() => setOverrides({})} className="text-xs text-blue-700 hover:underline">恢复参考价</button>
                )}
                <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-700"><X size={16} /></button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="bg-slate-50/60">
                  <tr>
                    <th className="th w-10">#</th>
                    <th className="th w-20">类别</th>
                    <th className="th">二手品牌与型号</th>
                    <th className="th">关键规格</th>
                    <th className="th w-36">成交价（可改）</th>
                    <th className="th w-32">区间 / 来源</th>
                    <th className="th w-36">兼容</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {USED_COLUMNS.map((cat, i) => {
                    const raw = build[cat] as UsedPart | undefined;
                    const val = overrides[cat] ?? raw?.price ?? 0;
                    const rowIssues = issues.filter((x) => x.categories.includes(cat));
                    return (
                      <tr key={cat} className="hover:bg-slate-50/70">
                        <td className="td text-slate-400 num">{String(i + 1).padStart(2, '0')}</td>
                        <td className="td font-medium text-slate-700">{USED_CATEGORY_META[cat].short}</td>
                        <td className="td">
                          {raw ? <><span className="text-slate-400 mr-1.5">{raw.brand}</span><span className="font-medium text-slate-900">{raw.name}</span></>
                            : <span className="text-slate-400">不配独显（CPU 核显点亮）</span>}
                          {cat === 'cpu' && raw && (
                            <span className={`chip ml-2 ${(raw as UsedPart<Extract<Part, { category: 'cpu' }>>).igpu ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                              {(raw as UsedPart<Extract<Part, { category: 'cpu' }>>).igpu ?? '无核显'}
                            </span>
                          )}
                        </td>
                        <td className="td text-xs text-slate-500">{raw ? usedSpecLine(raw) : '—'}</td>
                        <td className="td">
                          <div className="flex items-center gap-1">
                            <span className="text-red-600 text-xs">¥</span>
                            <input type="number" min={0} step={1} value={val}
                              onChange={(e) => setOverrides({ ...overrides, [cat]: Math.max(0, Number(e.target.value) || 0) })}
                              className="w-24 border border-slate-200 rounded-md px-2 py-1 text-sm num focus:border-blue-500 outline-none" />
                          </div>
                        </td>
                        <td className="td text-[11px] text-slate-500">
                          {raw ? <div>¥{raw.used.low}~{raw.used.high}<div className="text-slate-400 truncate max-w-[180px]" title={raw.used.sample}>{raw.used.sample}</div></div> : '—'}
                        </td>
                        <td className="td text-xs">
                          {rowIssues.length ? (
                            <span className={rowIssues.some((x) => x.level === 'error') ? 'text-red-600' : 'text-amber-700'}>
                              {rowIssues[0].message}
                            </span>
                          ) : <span className="text-emerald-600">✓ 兼容</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold">
                    <td colSpan={4} className="td text-right text-slate-700">全二手总体成本合计</td>
                    <td className="td text-lg text-red-600 num">{yen(total)}</td>
                    <td colSpan={2} className="td text-xs text-slate-500">
                      {errors.length === 0 ? '0 冲突' : `${errors.length} 冲突`}
                      {warnings.length > 0 && ` · ${warnings.length} 提示`}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 吸底报价条 */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0b1220] text-white border-t border-slate-700 shadow-2xl">
        <div className="max-w-[1920px] mx-auto px-4 md:px-6 py-2.5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
            {USED_COLUMNS.map((cat) => {
              const p = build[cat];
              const price = overrides[cat] ?? p?.price ?? 0;
              return (
                <button key={cat} onClick={() => colRefs.current[cat]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })}
                  className={`text-left rounded-md border px-2 py-1 text-[11px] transition-colors ${
                    p ? 'border-white/15 bg-white/5 hover:bg-white/10' : 'border-dashed border-white/10 bg-transparent'
                  }`}>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">{USED_CATEGORY_META[cat].short}</span>
                    <span className="font-semibold max-w-[130px] truncate">{p ? p.name : '核显点亮'}</span>
                    <span className="text-red-400 num font-bold">{yen(price)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-[10px] text-slate-400">
                已选 {USED_COLUMNS.filter((c) => build[c] || (c === 'gpu' && !!build.cpu)).length}/8 项 ·
                <span className={errors.length ? 'text-red-400 ml-1' : 'text-emerald-400 ml-1'}>
                  {errors.length ? `${errors.length} 项冲突` : '接口全部兼容'}
                </span>
                {warnings.length > 0 && <span className="text-amber-400 ml-1">· {warnings.length} 提示</span>}
              </div>
              <div className="text-2xl font-bold text-red-500 num leading-tight">{yen(total)}</div>
            </div>
            <button onClick={() => setShowDetail((v) => !v)}
              className={`btn text-xs ${showDetail ? 'bg-blue-700 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
              <Table2 size={14} /> 明细/改价
            </button>
            <button onClick={copyList} className="btn bg-white/10 hover:bg-white/20 text-white text-xs">
              <Copy size={14} /> {copied ? '已复制' : '复制清单'}
            </button>
            <button onClick={exportCsv} className="btn bg-white/10 hover:bg-white/20 text-white text-xs">
              <Download size={14} /> 导出 CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
