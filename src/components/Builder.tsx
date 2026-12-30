'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Eraser, Info, Sparkles } from 'lucide-react';
import type { Build, Category, Part } from '@/lib/types';
import { CATEGORY_META, CATEGORY_ORDER, findPart } from '@/data/catalog';
import { PRESETS } from '@/data/presets';
import { pruneIncompatible, totalPrice, validateBuild } from '@/lib/compatibility';
import { PartPicker } from '@/components/PartPicker';
import { QuotePanel } from '@/components/QuotePanel';

interface BuilderProps {
  initialCpu?: string;
  initialMb?: string;
  initialGpu?: string;
}

export function Builder({ initialCpu, initialMb, initialGpu }: BuilderProps) {
  const [build, setBuild] = useState<Build>(() => {
    if (!initialCpu && !initialMb && !initialGpu) return { ...PRESETS[4].parts };
    const seed: Build = {};
    if (initialCpu) seed.cpu = findPart(initialCpu);
    if (initialMb) seed.motherboard = findPart(initialMb);
    if (initialGpu) seed.gpu = findPart(initialGpu);
    // 若同时传 CPU+主板且冲突，以 CPU 为准移除主板
    return pruneIncompatible(seed).build;
  });
  const [active, setActive] = useState<Category>('cpu');
  const [customPrices, setCustomPrices] = useState<Record<string, number>>({});
  const [budget, setBudget] = useState<number>(10000);
  const [notice, setNotice] = useState<string | null>(null);

  const issues = useMemo(() => validateBuild(build), [build]);
  const activePreset = PRESETS.find((p) =>
    CATEGORY_ORDER.every((cat) => p.parts[cat]?.id === build[cat]?.id)
  )?.id;

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleSelect = (cat: Category, part: Part) => {
    const { build: next, removed } = pruneIncompatible({ ...build, [cat]: part });
    setBuild(next);
    if (removed.length) {
      const names = removed.map((c) => CATEGORY_META[c].short).join('、');
      setNotice(`已选用 ${part.name}，因兼容性自动移除了：${names}`);
    } else {
      setNotice(null);
    }
  };

  const handleRemove = (cat: Category) => {
    const { [cat]: _drop, ...rest } = build;
    const pruned = pruneIncompatible(rest);
    setBuild(pruned.build);
    if (pruned.removed.length) {
      setNotice(`移除 ${CATEGORY_META[cat].short} 后，同时移除了不兼容的：${pruned.removed.map((c) => CATEGORY_META[c].short).join('、')}`);
    }
  };

  const loadPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setBuild({ ...preset.parts });
    setCustomPrices({});
    setBudget(Math.ceil((totalPrice(preset.parts) + 500) / 1000) * 1000);
    setNotice(`已载入方案：${preset.name}（${preset.subtitle}）`);
  };

  const priceOf = (part: Part) => customPrices[part.id] ?? part.price;
  const buildText = () => {
    const lines = ['【DIY 主机配置单】', ...CATEGORY_ORDER.map((cat) => {
      const part = build[cat];
      return `${CATEGORY_META[cat].short}：${part ? `${part.name}  ¥${priceOf(part)}` : '—'}`;
    }), `整机合计：¥${totalPrice(build).toLocaleString('zh-CN')}`];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildText());
      setNotice('配置单已复制到剪贴板');
    } catch {
      setNotice('复制失败，请使用「导出 CSV」保存');
    }
  };

  const handleExport = () => {
    const rows = [
      ['配件', '型号', '品牌', '单价(元)', '备注'],
      ...CATEGORY_ORDER.map((cat) => {
        const part = build[cat];
        return [CATEGORY_META[cat].short, part?.name ?? '', part?.brand ?? '', part ? String(priceOf(part)) : '', part?.note ?? ''];
      }),
      ['合计', '', '', String(totalPrice(build)), ''],
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = '装机配置单.csv';
    a.click();
    URL.revokeObjectURL(url);
    setNotice('已导出 装机配置单.csv');
  };

  return (
    <div className="space-y-4">
      {/* 预设方案栏 */}
      <div className="card px-4 py-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Sparkles size={16} className="text-red-600" />
            一键载入整机方案
            <span className="text-xs font-normal text-slate-400">· 均为已校验可装机组合</span>
          </div>
          <button onClick={() => { setBuild({}); setCustomPrices({}); setNotice('已清空配置，可从头选配'); }}
            className="btn-ghost text-xs py-1">
            <Eraser size={13} /> 清空重配
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-2.5">
          {PRESETS.map((p) => (
            <button key={p.id} onClick={() => loadPreset(p.id)}
              className={`text-left px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                activePreset === p.id
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
              }`}
              title={p.subtitle}>
              <span className="font-medium">{p.name}</span>
              <span className={`ml-2 num ${activePreset === p.id ? 'text-blue-100' : 'text-red-600 font-medium'}`}>{p.budgetLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 状态提示条 */}
      {notice && (
        <div className="flex items-center gap-2 text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg px-3 py-2">
          <Info size={14} className="shrink-0" />
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="ml-auto text-blue-400 hover:text-blue-700">关闭</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3">
          {/* 分类 Tab */}
          <div className="card p-1.5 flex gap-1 overflow-x-auto">
            {CATEGORY_ORDER.map((cat) => {
              const part = build[cat];
              const isActive = active === cat;
              return (
                <button key={cat} onClick={() => setActive(cat)}
                  className={`flex-1 min-w-[84px] px-2 py-2 rounded-lg text-center transition-colors ${
                    isActive ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}>
                  <div className="flex items-center justify-center gap-1.5 text-xs font-semibold">
                    {part && <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-300' : 'bg-emerald-500'}`} />}
                    {CATEGORY_META[cat].short}
                  </div>
                  <div className={`text-[10px] mt-0.5 truncate max-w-[110px] mx-auto ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                    {part ? part.name : CATEGORY_META[cat].required ? '必选' : '可选'}
                  </div>
                </button>
              );
            })}
          </div>

          <PartPicker category={active} build={build} customPrices={customPrices} onSelect={handleSelect} />

          {/* 兼容状态汇总条 */}
          <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs border ${
            issues.some((i) => i.level === 'error')
              ? 'bg-red-50 border-red-200 text-red-700'
              : issues.length
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}>
            {issues.some((i) => i.level === 'error') ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
            <span>
              {issues.length === 0
                ? '当前组合完全兼容 · 切换任意配件时系统会自动过滤冲突型号并同步右侧报价'
                : `当前共 ${issues.length} 条校验结果，详见右侧报价单`}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4">
          <QuotePanel
            build={build}
            issues={issues}
            customPrices={customPrices}
            onPriceChange={(id, price) => setCustomPrices((prev) => ({ ...prev, [id]: price }))}
            onRemove={handleRemove}
            budget={budget}
            onBudgetChange={setBudget}
            onCopy={handleCopy}
            onExport={handleExport}
          />
        </div>
      </div>
    </div>
  );
}
