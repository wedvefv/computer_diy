'use client';

import { Fragment, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp, CircuitBoard, Info } from 'lucide-react';
import { CPUs, Motherboards, PRICE_UPDATED_AT } from '@/data/catalog';
import { cpusForMotherboard } from '@/lib/compatibility';
import type { Motherboard } from '@/lib/types';

export default function MotherboardsPage() {
  const [socket, setSocket] = useState('全部');
  const [memory, setMemory] = useState('全部');
  const [expanded, setExpanded] = useState<string | null>(null);

  const sockets = useMemo(() => Array.from(new Set(Motherboards.map((m) => m.socket))), []);
  const list = useMemo(() => Motherboards
    .filter((m) => (socket === '全部' || m.socket === socket) && (memory === '全部' || m.memoryType === memory))
    .sort((a, b) => a.price - b.price), [socket, memory]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2"><CircuitBoard size={22} className="text-blue-700" /> 主板与适配 CPU</h1>
          <p className="text-xs text-slate-500 mt-1">以「板 U 匹配清单」为准（含插槽/BIOS/供电核对）· 展开任意主板查看已核对可装的 CPU</p>
        </div>
        <span className="chip bg-slate-200 text-slate-600">参考价更新 {PRICE_UPDATED_AT}</span>
      </div>

      <div className="flex items-start gap-2 text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
        <Info size={15} className="shrink-0 mt-0.5" />
        <span>关键规则：<b>同插槽 ≠ 一定兼容</b>。除插槽与芯片组代际（如 B550 不支持 Zen+ 3400G）外，还要看主板供电能否压住 CPU（H610 不收 i9、A620 不收 9950X3D）。每块主板的 CPU 清单来自逐项核对的「板 U 匹配库」，只列能装且能稳定用的组合。</span>
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-sm text-slate-800">主板清单（{list.length} 款）</h2>
          <div className="flex gap-2">
            <select value={socket} onChange={(e) => { setSocket(e.target.value); setExpanded(null); }} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="全部">全部插槽</option>{sockets.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={memory} onChange={(e) => { setMemory(e.target.value); setExpanded(null); }} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="全部">全部内存</option><option value="DDR4">DDR4</option><option value="DDR5">DDR5</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-50"><tr>
              <th className="th">品牌 / 型号</th><th className="th">芯片组</th><th className="th">插槽</th>
              <th className="th">内存</th><th className="th">板型</th><th className="th">供电</th>
              <th className="th">M.2</th><th className="th">无线</th><th className="th text-right">参考价</th><th className="th">适配 CPU</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((mb: Motherboard) => {
                const cpus = cpusForMotherboard(mb, CPUs).sort((a, b) => a.price - b.price);
                const isOpen = expanded === mb.id;
                return (
                  <Fragment key={mb.id}>
                    <tr className={`hover:bg-slate-50 ${isOpen ? 'bg-blue-50/40' : ''}`}>
                      <td className="td">
                        <span className="chip bg-slate-100 text-slate-600 mr-1.5">{mb.brand}</span>
                        <span className="font-medium text-slate-900">{mb.name}</span>
                        {mb.note && <div className="text-[11px] text-slate-400">{mb.note}</div>}
                      </td>
                      <td className="td text-xs font-medium">{mb.chipset}</td>
                      <td className="td text-xs num">{mb.socket}</td>
                      <td className="td"><span className={`chip ${mb.memoryType === 'DDR5' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{mb.memoryType}</span></td>
                      <td className="td text-xs">{mb.formFactor}</td>
                      <td className="td text-xs num">{mb.powerPhase}</td>
                      <td className="td text-xs num">{mb.m2Slots} 个</td>
                      <td className="td text-xs">{mb.wifi ?? '—'}</td>
                      <td className="td num text-right font-semibold text-red-600">¥{mb.price.toLocaleString('zh-CN')}</td>
                      <td className="td">
                        <button onClick={() => setExpanded(isOpen ? null : mb.id)}
                          className="btn-ghost text-xs py-1 px-2 whitespace-nowrap">
                          {cpus.length} 款 {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={10} className="px-4 py-3">
                          <div className="text-xs font-semibold text-slate-700 mb-2">
                            {mb.name}（{mb.socket} · {mb.chipset} · {mb.memoryType}）可搭配 CPU：
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                            {cpus.map((cpu) => (
                              <div key={cpu.id} className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-xs font-medium text-slate-800 truncate">{cpu.brand} {cpu.name}</div>
                                  <div className="text-[11px] text-slate-400 num">{cpu.cores}C/{cpu.threads}T · {cpu.boostGhz}GHz · {cpu.tdpW}W</div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-xs num font-semibold text-red-600">¥{cpu.price}</div>
                                  <Link href={`/?cpu=${cpu.id}&mb=${mb.id}`} className="text-[11px] text-blue-700 hover:underline inline-flex items-center gap-0.5">
                                    板 U 装机 <ArrowRight size={10} />
                                  </Link>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
