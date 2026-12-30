'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info, MonitorPlay } from 'lucide-react';
import { GPUs, PRICE_UPDATED_AT } from '@/data/catalog';

export default function GpusPage() {
  const [brand, setBrand] = useState('全部');
  const [target, setTarget] = useState('全部');
  const [sort, setSort] = useState<'price' | 'tdp'>('price');

  const list = useMemo(() => GPUs
    .filter((g) => (brand === '全部' || g.brand === brand) && (target === '全部' || g.target === target))
    .sort((a, b) => sort === 'price' ? a.price - b.price : a.tdpW - b.tdpW), [brand, target, sort]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2"><MonitorPlay size={22} className="text-blue-700" /> 常见显卡与参考价</h1>
          <p className="text-xs text-slate-500 mt-1">显存 / 功耗 / 卡长 / 供电接口齐全，装机工作台自动校验机箱限长与电源容量</p>
        </div>
        <span className="chip bg-slate-200 text-slate-600">参考价更新 {PRICE_UPDATED_AT}</span>
      </div>

      {/* 行情提示 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="card p-3.5">
          <div className="text-xs font-semibold text-slate-900">2K 光栅性价比</div>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">RX 9070 GRE 12G（¥4499）性能仅落后 RTX 5070 约 5%~10%，价格低约 ¥2600；纯游戏优先看它。</p>
        </div>
        <div className="card p-3.5">
          <div className="text-xs font-semibold text-slate-900">N 卡 / DLSS 与生产力</div>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">RTX 5060 Ti 16G 适合 AI、渲染与大显存场景；RTX 5070 Ti 16G 为 4K + 创作均衡选择，但 2026 年底溢价明显。</p>
        </div>
        <div className="card p-3.5">
          <div className="text-xs font-semibold text-slate-900">装机避坑</div>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">12V-2x6 显卡建议配 ATX 3.1 原生电源；长卡（≥300mm）务必确认机箱限长；RTX 5090 需 ≥1000W 电源。</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-sm text-slate-800">显卡清单（{list.length} 款）</h2>
          <div className="flex gap-2">
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="全部">全部品牌</option><option value="NVIDIA">NVIDIA</option><option value="AMD">AMD</option>
            </select>
            <select value={target} onChange={(e) => setTarget(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="全部">全部定位</option><option value="1080P">1080P</option><option value="2K">2K</option><option value="4K">4K</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as 'price' | 'tdp')} className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
              <option value="price">按价格升序</option><option value="tdp">按功耗升序</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-50"><tr>
              <th className="th">型号</th><th className="th">显存</th><th className="th">功耗</th>
              <th className="th">卡长</th><th className="th">供电</th><th className="th">总线</th>
              <th className="th">定位</th><th className="th text-right">参考价</th><th className="th">操作</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="td">
                    <span className={`chip mr-1.5 ${g.brand === 'NVIDIA' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{g.brand}</span>
                    <span className="font-medium text-slate-900">{g.name}</span>
                    {g.highlight && <span className="chip bg-amber-50 text-amber-700 ml-1.5">{g.highlight}</span>}
                    {g.note && <div className="text-[11px] text-slate-400">{g.note}</div>}
                  </td>
                  <td className="td text-xs num">{g.vramGb}GB {g.vramType}</td>
                  <td className="td text-xs num">{g.tdpW} W</td>
                  <td className="td text-xs num">{g.lengthMm} mm</td>
                  <td className="td text-xs">{g.powerConnector}</td>
                  <td className="td text-xs">{g.pcie}</td>
                  <td className="td"><span className="chip bg-blue-50 text-blue-700">{g.target}</span></td>
                  <td className="td num text-right font-semibold text-red-600">¥{g.price.toLocaleString('zh-CN')}</td>
                  <td className="td">
                    <Link href={`/?gpu=${g.id}`} className="text-xs text-blue-700 hover:underline whitespace-nowrap inline-flex items-center gap-0.5">
                      加入装机 <ArrowRight size={11} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-2">
        <Info size={14} className="text-blue-700 shrink-0" />
        <span>价格为公开渠道参考价，2026 年存储与显卡波动较大；工作台内可直接修改任意配件单价并实时重算合计。</span>
      </div>
    </div>
  );
}
