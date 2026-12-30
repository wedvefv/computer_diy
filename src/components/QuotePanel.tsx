'use client';

import { AlertTriangle, CheckCircle2, Copy, Download, Trash2, X, Zap } from 'lucide-react';
import type { Build, Category, Issue } from '@/lib/types';
import { CATEGORY_META, CATEGORY_ORDER } from '@/data/catalog';
import { recommendedPsuWattage } from '@/lib/compatibility';

interface Props {
  build: Build;
  issues: Issue[];
  customPrices: Record<string, number>;
  onPriceChange: (partId: string, price: number) => void;
  onRemove: (cat: Category) => void;
  budget: number;
  onBudgetChange: (v: number) => void;
  onCopy: () => void;
  onExport: () => void;
}

export function QuotePanel({
  build, issues, customPrices, onPriceChange, onRemove,
  budget, onBudgetChange, onCopy, onExport,
}: Props) {
  const errors = issues.filter((i) => i.level === 'error');
  const warnings = issues.filter((i) => i.level === 'warning');
  const priceOf = (part: { id: string; price: number }) => customPrices[part.id] ?? part.price;
  const total = CATEGORY_ORDER.reduce((s, cat) => s + (build[cat] ? priceOf(build[cat]!) : 0), 0);
  const cpuW = build.cpu?.tdpW ?? 0;
  const gpuW = build.gpu?.tdpW ?? 0;
  const needPsu = recommendedPsuWattage(build);
  const budgetPct = budget > 0 ? Math.min(100, (total / budget) * 100) : 0;
  const overBudget = budget > 0 && total > budget;

  return (
    <div className="card sticky top-[70px] overflow-hidden">
      <div className="bg-[#0b1220] text-white px-4 py-3 flex items-center justify-between">
        <div>
          <div className="font-semibold text-sm">实时报价单</div>
          <div className="text-[11px] text-slate-400">选配即刷新 · 单价可直接改</div>
        </div>
        <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
          errors.length ? 'bg-red-500/20 text-red-300' : warnings.length ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
        }`}>
          {errors.length ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
          {errors.length ? `${errors.length} 处冲突` : warnings.length ? `${warnings.length} 条提示` : '兼容通过'}
        </div>
      </div>

      {/* 报价明细表 */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="th w-14">配件</th>
              <th className="th">型号</th>
              <th className="th w-20 text-right">单价 ¥</th>
              <th className="th w-20 text-right">小计 ¥</th>
              <th className="th w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {CATEGORY_ORDER.map((cat) => {
              const part = build[cat];
              const meta = CATEGORY_META[cat];
              const p = part ? priceOf(part) : 0;
              return (
                <tr key={cat} className={part ? 'bg-white hover:bg-blue-50/30' : 'bg-slate-50/50'}>
                  <td className="td text-xs font-medium text-slate-500">{meta.short}</td>
                  <td className="td">
                    {part ? (
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 text-[13px] truncate" title={part.name}>{part.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{part.brand}</div>
                      </div>
                    ) : (
                      <span className={`text-xs ${meta.required ? 'text-slate-400' : 'text-slate-300'}`}>
                        {meta.required ? '待选择' : '可选（无独显）'}
                      </span>
                    )}
                  </td>
                  <td className="td text-right p-1">
                    {part ? (
                      <input
                        type="number" min={0} step={10}
                        value={p}
                        onChange={(e) => onPriceChange(part.id, Math.max(0, Number(e.target.value) || 0))}
                        className="num w-[72px] text-right text-[13px] px-1.5 py-1 rounded border border-slate-200 focus:border-blue-500 focus:outline-none bg-white"
                        aria-label={`${part.name} 单价`}
                      />
                    ) : <span className="text-slate-300 text-xs">—</span>}
                  </td>
                  <td className="td num text-right font-medium text-[13px]">{part ? p.toLocaleString('zh-CN') : '—'}</td>
                  <td className="td px-1">
                    {part && (
                      <button onClick={() => onRemove(cat)} className="text-slate-300 hover:text-red-600 transition-colors" title="移除该项">
                        <X size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-slate-900 text-white">
              <td colSpan={3} className="px-3 py-3 text-sm font-medium">整机合计</td>
              <td className={`num px-3 py-3 text-right text-2xl font-bold ${overBudget ? 'text-red-400' : 'text-white'}`}>
                ¥{total.toLocaleString('zh-CN')}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* 预算控制 */}
      <div className="px-4 py-3 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500">预算目标</span>
          <div className="flex items-center gap-1">
            <span className="text-slate-400">¥</span>
            <input
              type="number" min={0} step={500} value={budget || ''}
              placeholder="不限"
              onChange={(e) => onBudgetChange(Math.max(0, Number(e.target.value) || 0))}
              className="num w-24 text-right text-xs px-2 py-1 rounded border border-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
        {budget > 0 && (
          <>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className={`h-full rounded-full transition-all ${overBudget ? 'bg-red-600' : 'bg-blue-700'}`} style={{ width: `${budgetPct}%` }} />
            </div>
            <div className={`text-[11px] mt-1.5 num ${overBudget ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
              {overBudget
                ? `超预算 ¥${(total - budget).toLocaleString('zh-CN')}`
                : `剩余 ¥${(budget - total).toLocaleString('zh-CN')}（已用 ${budgetPct.toFixed(0)}%）`}
            </div>
          </>
        )}
      </div>

      {/* 功耗估算 */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-slate-600"><Zap size={14} className="text-amber-500" /> 峰值功耗估算</span>
        <span className="num text-slate-700">
          CPU {cpuW}W + GPU {gpuW}W → 建议电源 ≥ <b className="text-blue-700">{needPsu}W</b>
        </span>
      </div>

      {/* 兼容性检查 */}
      <div className="px-4 py-3">
        <div className="text-xs font-semibold text-slate-600 mb-2">兼容性检查</div>
        {issues.length === 0 ? (
          <div className="flex items-start gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>已选配件全部通过插槽、芯片组、内存、板型、散热与电源校验，可直接装机。</span>
          </div>
        ) : (
          <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {issues.map((issue, i) => (
              <li key={i} className={`flex items-start gap-2 text-xs rounded-lg px-2.5 py-2 border ${
                issue.level === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>{issue.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="px-4 pb-4 flex gap-2">
        <button onClick={onCopy} className="btn-primary flex-1"><Copy size={14} /> 复制配置单</button>
        <button onClick={onExport} className="btn-ghost"><Download size={14} /> 导出 CSV</button>
      </div>
    </div>
  );
}
