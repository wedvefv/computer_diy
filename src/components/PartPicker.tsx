'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Check, Search, ShieldCheck } from 'lucide-react';
import type { Build, Category, Part } from '@/lib/types';
import { CATALOG, CATEGORY_META } from '@/data/catalog';
import { checkCandidate } from '@/lib/compatibility';
import { partBadge, partChips } from '@/components/PartSpec';

interface Props {
  category: Category;
  build: Build;
  customPrices: Record<string, number>;
  onSelect: (category: Category, part: Part) => void;
}

export function PartPicker({ category, build, customPrices, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [onlyCompatible, setOnlyCompatible] = useState(false);
  const [brand, setBrand] = useState('全部');

  const meta = CATEGORY_META[category];
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG[category]
      .map((part) => {
        const issues = checkCandidate(category, part, build);
        const errors = issues.filter((i) => i.level === 'error');
        const warnings = issues.filter((i) => i.level === 'warning');
        return { part, errors, warnings, selected: build[category]?.id === part.id };
      })
      .filter((row) => {
        if (onlyCompatible && row.errors.length > 0 && !row.selected) return false;
        if (brand !== '全部' && row.part.brand !== brand) return false;
        if (!q) return true;
        const hay = [row.part.name, row.part.brand, ...partChips(row.part), row.part.note ?? ''].join(' ').toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (a.selected !== b.selected) return a.selected ? -1 : 1;
        const score = (x: typeof a) => x.errors.length * 10 + x.warnings.length;
        return score(a) - score(b) || a.part.price - b.part.price;
      });
  }, [category, build, query, onlyCompatible, brand]);

  const brands = useMemo(() => ['全部', ...Array.from(new Set(CATALOG[category].map((p) => p.brand)))], [category]);
  const compatibleCount = CATALOG[category].filter((p) => !checkCandidate(category, p, build).some((i) => i.level === 'error')).length;

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-slate-900">{meta.label}</h2>
            <span className="chip bg-blue-50 text-blue-700">兼容 {compatibleCount}/{CATALOG[category].length}</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{meta.hint} · 点选后右侧报价即时更新</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query} onChange={(e) => { setQuery(e.target.value); setBrand('全部'); }}
              placeholder="搜索型号 / 参数"
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg w-44 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <select value={brand} onChange={(e) => setBrand(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:border-blue-500 focus:outline-none">
            {brands.map((b) => <option key={b} value={b}>{b === '全部' ? '全部品牌' : b}</option>)}
          </select>
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none px-1">
            <input type="checkbox" checked={onlyCompatible} onChange={(e) => setOnlyCompatible(e.target.checked)}
              className="accent-blue-700" />
            <ShieldCheck size={14} className="text-blue-700" /> 仅看兼容
          </label>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="th">型号 / 规格</th>
              <th className="th w-24 text-right">参考价</th>
              <th className="th w-20 text-center">状态</th>
              <th className="th w-20 text-center">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map(({ part, errors, warnings, selected }) => {
              const blocked = errors.length > 0 && !selected;
              return (
                <tr key={part.id} className={`transition-colors ${
                  selected ? 'bg-blue-50/70' : blocked ? 'bg-slate-50/60 opacity-70' : 'hover:bg-slate-50'
                }`}>
                  <td className="td">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="chip bg-slate-100 text-slate-600">{partBadge(part)}</span>
                      <span className={`font-medium text-[13px] ${blocked ? 'text-slate-500' : 'text-slate-900'}`}>{part.name}</span>
                      {part.highlight && <span className="chip bg-red-50 text-red-600">{part.highlight}</span>}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {partChips(part).map((s, i) => (
                        <span key={i} className="text-[11px] text-slate-500 bg-slate-100/80 rounded px-1.5 py-0.5">{s}</span>
                      ))}
                    </div>
                    {(errors.length > 0 || warnings.length > 0) && (
                      <div className={`text-[11px] mt-1.5 flex items-start gap-1 ${errors.length ? 'text-red-600' : 'text-amber-700'}`}>
                        <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                        <span>{(errors.length ? errors : warnings).map((i) => i.message).join('；')}</span>
                      </div>
                    )}
                    {part.note && <div className="text-[11px] text-slate-400 mt-1">{part.note}</div>}
                  </td>
                  <td className="td num text-right font-semibold text-slate-900">
                    ¥{(customPrices[part.id] ?? part.price).toLocaleString('zh-CN')}
                  </td>
                  <td className="td text-center">
                    {selected ? (
                      <span className="chip bg-blue-700 text-white">已选</span>
                    ) : errors.length > 0 ? (
                      <span className="chip bg-red-50 text-red-600">冲突</span>
                    ) : warnings.length > 0 ? (
                      <span className="chip bg-amber-50 text-amber-700">提示</span>
                    ) : (
                      <span className="chip bg-emerald-50 text-emerald-700">兼容</span>
                    )}
                  </td>
                  <td className="td text-center">
                    <button
                      disabled={blocked}
                      onClick={() => onSelect(category, part)}
                      className={`btn text-xs px-2.5 py-1 ${selected ? 'bg-blue-700 text-white' : blocked ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'border border-blue-200 text-blue-700 hover:bg-blue-50'}`}
                    >
                      {selected ? <><Check size={13} /> 已选用</> : blocked ? '不兼容' : '选用'}
                    </button>
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr><td colSpan={4} className="text-center text-sm text-slate-400 py-10">没有符合条件的配件</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
