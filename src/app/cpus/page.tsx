'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Cpu, Scale } from 'lucide-react';
import { CPUs, PRICE_UPDATED_AT } from '@/data/catalog';
import { CPU_MATCHUPS, PLATFORMS } from '@/data/comparisons';
import { findPart } from '@/data/catalog';
import type { Cpu as CpuType } from '@/lib/types';

function SpecRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
      <span className="text-slate-400">{label}</span>
      <span className={`num font-medium ${highlight ? 'text-red-600' : 'text-slate-800'}`}>{value}</span>
    </div>
  );
}

function CpuCard({ cpu, brand }: { cpu: CpuType; brand: 'Intel' | 'AMD' }) {
  return (
    <div className={`rounded-lg p-3 border ${brand === 'Intel' ? 'bg-blue-50/60 border-blue-200' : 'bg-red-50/60 border-red-200'}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className={`chip ${brand === 'Intel' ? 'bg-blue-700 text-white' : 'bg-red-600 text-white'}`}>{brand}</span>
          <div className="font-semibold text-sm text-slate-900 mt-1">{cpu.name}</div>
          <div className="text-[11px] text-slate-500">{cpu.tier} · {cpu.socket}</div>
        </div>
        <div className="text-right">
          <div className="num text-xl font-bold text-red-600">¥{cpu.price.toLocaleString('zh-CN')}</div>
          <Link href={`/?cpu=${cpu.id}`} className="inline-flex items-center gap-0.5 text-[11px] text-blue-700 hover:underline mt-0.5">
            用它装机 <ArrowRight size={11} />
          </Link>
        </div>
      </div>
      <SpecRow label="核心 / 线程" value={`${cpu.cores} 核 ${cpu.threads} 线程`} />
      <SpecRow label="最大加速" value={`${cpu.boostGhz} GHz`} />
      <SpecRow label="三级缓存" value={`${cpu.l3Mb} MB`} />
      <SpecRow label="峰值功耗" value={`${cpu.tdpW} W`} />
      <SpecRow label="内存支持" value={cpu.memorySupport.join(' / ')} />
      <SpecRow label="核显" value={cpu.igpu ?? '无（需独显）'} />
      {cpu.highlight && <div className="text-[11px] text-slate-600 mt-2">{cpu.highlight}</div>}
    </div>
  );
}

export default function CpusPage() {
  const [brandFilter, setBrandFilter] = useState('全部');
  const [socketFilter, setSocketFilter] = useState('全部');
  const sockets = useMemo(() => Array.from(new Set(CPUs.map((c) => c.socket))), []);
  const list = useMemo(() => CPUs.filter((c) =>
    (brandFilter === '全部' || c.brand === brandFilter) &&
    (socketFilter === '全部' || c.socket === socketFilter)
  ).sort((a, b) => a.price - b.price), [brandFilter, socketFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2"><Cpu size={22} className="text-blue-700" /> Intel vs AMD 同级 CPU 对比</h1>
          <p className="text-xs text-slate-500 mt-1">按 2026 年 12 月定位与市场价配对 · 所有型号均可直接带入装机工作台校验组合</p>
        </div>
        <span className="chip bg-slate-200 text-slate-600">参考价更新 {PRICE_UPDATED_AT}</span>
      </div>

      {/* 同级对标 */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5"><Scale size={16} className="text-red-600" /> 同级别横向对标</h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {CPU_MATCHUPS.map((m) => {
            const intel = findPart<CpuType>(m.intelId)!;
            const amd = findPart<CpuType>(m.amdId)!;
            return (
              <div key={m.id} className="card p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="chip bg-slate-900 text-white">{m.tier}</span>
                    <span className="text-xs text-slate-500">{m.scene}</span>
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-stretch">
                  <CpuCard cpu={intel} brand="Intel" />
                  <div className="flex items-center justify-center text-xs font-bold text-slate-400">VS</div>
                  <CpuCard cpu={amd} brand="AMD" />
                </div>
                <div className="mt-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span className="font-semibold text-slate-800">怎么选：</span>{m.verdict}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 平台速查 */}
      <section className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 font-semibold text-sm text-slate-800">平台 / 插槽 / 内存代际速查</div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-50"><tr>
              <th className="th">平台</th><th className="th">插槽</th><th className="th">支持代际</th>
              <th className="th">内存</th><th className="th">芯片组</th><th className="th">升级前景</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {PLATFORMS.map((p) => (
                <tr key={p.platform} className="hover:bg-slate-50">
                  <td className="td font-medium text-slate-900">{p.platform}</td>
                  <td className="td num">{p.socket}</td>
                  <td className="td text-xs">{p.generations}</td>
                  <td className="td"><span className={`chip ${p.memoryType === 'DDR5' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{p.memoryType}</span></td>
                  <td className="td text-xs">{p.chipsets}</td>
                  <td className="td text-xs text-slate-500">{p.upgradePath}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 全量 CPU 表 */}
      <section className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-sm text-slate-800">全部在库 CPU（{list.length} 款）</h2>
          <div className="flex gap-2">
            <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="全部">全部品牌</option><option value="Intel">Intel</option><option value="AMD">AMD</option>
            </select>
            <select value={socketFilter} onChange={(e) => setSocketFilter(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="全部">全部插槽</option>{sockets.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-50 sticky top-0"><tr>
              <th className="th">型号</th><th className="th">插槽/代际</th><th className="th">规格</th>
              <th className="th">加速</th><th className="th">L3</th><th className="th">功耗</th>
              <th className="th">内存</th><th className="th">核显</th><th className="th text-right">参考价</th><th className="th"></th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="td">
                    <span className={`chip mr-1.5 ${c.brand === 'Intel' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>{c.brand}</span>
                    <span className="font-medium text-slate-900">{c.name}</span>
                    {c.note && <div className="text-[11px] text-slate-400">{c.note}</div>}
                  </td>
                  <td className="td text-xs num">{c.socket} · {c.generation}</td>
                  <td className="td text-xs">{c.cores}C / {c.threads}T</td>
                  <td className="td text-xs num">{c.boostGhz} GHz</td>
                  <td className="td text-xs num">{c.l3Mb} MB</td>
                  <td className="td text-xs num">{c.tdpW} W</td>
                  <td className="td text-xs">{c.memorySupport.join('/')}</td>
                  <td className="td text-xs">{c.igpu ?? '无'}</td>
                  <td className="td num text-right font-semibold text-red-600">¥{c.price.toLocaleString('zh-CN')}</td>
                  <td className="td"><Link href={`/?cpu=${c.id}`} className="text-xs text-blue-700 hover:underline whitespace-nowrap">装机 →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
