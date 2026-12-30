'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CircuitBoard, Cpu, Info, Search, ShieldCheck, X, SlidersHorizontal } from 'lucide-react';
import { BOARD_CPU_PAIRS, groupedPairs } from '@/data/boardCpuPairs';
import { PRICE_UPDATED_AT } from '@/data/catalog';
import type { Cpu as CpuType } from '@/lib/types';

const yen = (n: number) => `¥${n.toLocaleString('zh-CN')}`;

export default function PairsPage() {
  const [socket, setSocket] = useState('');
  const [memoryType, setMemoryType] = useState('');
  const [igpu, setIgpu] = useState('');
  const [keyword, setKeyword] = useState('');

  const groups = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return groupedPairs()
      .map((g) => ({
        ...g,
        cpus: g.cpus.filter(({ cpu }) => {
          if (igpu === 'yes' && !cpu.igpu) return false;
          if (igpu === 'no' && cpu.igpu) return false;
          return true;
        }),
      }))
      .filter((g) => {
        if (socket && g.motherboard.socket !== socket) return false;
        if (memoryType && g.motherboard.memoryType !== memoryType) return false;
        if (kw && !`${g.motherboard.brand} ${g.motherboard.name} ${g.motherboard.chipset} ${g.cpus.map((x) => x.cpu.name).join(' ')}`.toLowerCase().includes(kw)) return false;
        return true;
      })
      .filter((g) => g.cpus.length > 0);
  }, [socket, memoryType, igpu, keyword]);

  const visiblePairs = groups.reduce((n, g) => n + g.cpus.length, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck size={22} className="text-blue-700" /> 板 U 匹配库
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            收集常见主板与 CPU 的真实可装组合 · 逐项核对插槽、BIOS/芯片组代际、供电与内存代际
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200">
            {BOARD_CPU_PAIRS.length} 组已核对组合
          </span>
          <span className="chip bg-slate-200 text-slate-600">参考价更新 {PRICE_UPDATED_AT}</span>
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
        <Info size={15} className="shrink-0 mt-0.5" />
        <span>
          这是本站兼容性的<b>唯一权威清单</b>：装机矩阵第 2 列只从下表取数，不按「同插槽」自动推算。
          例如同为 AM5，<b>A620M-B 不列 9950X3D</b>（供电 ≤120W）；同为 LGA1700，<b>H610M 不列 14700KF / 14900KF</b>；
          <b>B550 不列 3400G</b>（Zen+ 微码不支持）。点任意组合即可带入装机矩阵生成完整报价。
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <SlidersHorizontal size={14} className="text-slate-400" />
        <select value={socket} onChange={(e) => setSocket(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
          <option value="">全部插槽</option>
          {['AM5', 'LGA1700', 'LGA1851', 'AM4'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={memoryType} onChange={(e) => setMemoryType(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
          <option value="">全部内存</option>
          <option value="DDR5">DDR5</option>
          <option value="DDR4">DDR4</option>
        </select>
        <select value={igpu} onChange={(e) => setIgpu(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
          <option value="">全部核显类型</option>
          <option value="yes">带核显（可免独显点亮）</option>
          <option value="no">无核显（必配独显）</option>
        </select>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜主板 / 芯片组 / CPU"
            className="border border-slate-200 rounded-lg pl-7 pr-2 py-1.5 bg-white w-48 outline-none focus:border-blue-500" />
        </div>
        {(socket || memoryType || igpu || keyword) && (
          <button onClick={() => { setSocket(''); setMemoryType(''); setIgpu(''); setKeyword(''); }}
            className="text-slate-400 hover:text-slate-700 inline-flex items-center gap-0.5"><X size={14} /> 清除</button>
        )}
        <span className="ml-auto text-slate-500 num">显示 {groups.length} 块主板 · {visiblePairs} 组组合（主板按参考价升序，CPU 按参考价升序）</span>
      </div>

      <div className="space-y-4">
        {groups.map(({ motherboard: mb, cpus }) => (
          <div key={mb.id} className="card overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <CircuitBoard size={16} className="text-blue-700 shrink-0" />
                <span className="chip bg-slate-200 text-slate-600">{mb.brand}</span>
                <span className="font-semibold text-sm text-slate-900">{mb.name}</span>
                <span className="text-xs text-slate-500 num">
                  {mb.socket} · {mb.chipset} · {mb.memoryType} · {mb.formFactor} · {mb.powerPhase} 供电 · 建议 CPU ≤{mb.maxCpuTdpW}W · {mb.m2Slots}×M.2
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-bold text-red-600 num">{yen(mb.price)}</span>
                <span className="chip bg-blue-50 text-blue-700 num">{cpus.length} 款匹配 CPU</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse">
                <thead className="bg-slate-50/60">
                  <tr>
                    <th className="th">可装 CPU（价格升序）</th>
                    <th className="th w-32">核显</th>
                    <th className="th w-40">规格 / 功耗</th>
                    <th className="th w-24 text-right">CPU 价</th>
                    <th className="th w-28 text-right">板 U 合计</th>
                    <th className="th">核对备注</th>
                    <th className="th w-36">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cpus.map(({ cpu, note }: { cpu: CpuType; note?: string }) => (
                    <tr key={cpu.id} className="hover:bg-blue-50/30">
                      <td className="td">
                        <span className="chip bg-slate-100 text-slate-500 mr-1.5">{cpu.brand}</span>
                        <span className="font-medium text-slate-900">{cpu.name}</span>
                        <span className="ml-2 text-[11px] text-slate-400">{cpu.tier}</span>
                      </td>
                      <td className="td">
                        {cpu.igpu ? (
                          <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200">带核显 · {cpu.igpu}</span>
                        ) : (
                          <span className="chip bg-amber-50 text-amber-700 border border-amber-200">无核显 · 必配独显</span>
                        )}
                      </td>
                      <td className="td text-xs text-slate-500 num">
                        {cpu.cores}核{cpu.threads}线 · {cpu.boostGhz}GHz · {cpu.tdpW}W
                      </td>
                      <td className="td num text-right font-semibold text-red-600">{yen(cpu.price)}</td>
                      <td className="td num text-right font-bold text-red-600">{yen(mb.price + cpu.price)}</td>
                      <td className="td text-xs text-slate-500">{note ?? '—'}</td>
                      <td className="td">
                        <Link href={`/?mb=${mb.id}&cpu=${cpu.id}`}
                          className="btn-ghost text-xs text-blue-700 hover:text-blue-900 inline-flex items-center gap-1">
                          <Cpu size={13} /> 带入装机 <ArrowRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        {groups.length === 0 && (
          <div className="card p-10 text-center text-sm text-slate-400">没有符合筛选条件的板 U 组合</div>
        )}
      </div>
    </div>
  );
}
