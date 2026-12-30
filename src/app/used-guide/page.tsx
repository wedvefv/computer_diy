import Link from 'next/link';
import { ArrowLeft, ShieldAlert, Info, TrendingDown, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Part } from '@/lib/types';
import { USED_CATALOG, USED_CATEGORY_ORDER, USED_PRICE_DATE, type UsedPart } from '@/data/usedCatalog';
import { USED_BOARD_CPU_PAIRS } from '@/data/usedBoardCpuPairs';
import { USED_RECOMMENDS } from '@/data/usedPresets';
import { usedPlatformSummary, usedTotalPrice, usedSpecLine, usedValidateBuild } from '@/lib/usedEngine';

export const metadata = { title: '二手行情口径与验机指南 · DIY 装机单' };

const yen = (n: number) => `¥${n.toLocaleString('zh-CN')}`;

export default function UsedGuidePage() {
  const platform = usedPlatformSummary();
  const sources = Array.from(new Set(
    USED_CATEGORY_ORDER.flatMap((c) => (USED_CATALOG[c] as UsedPart[]).map((p) => p.used.sample))
  ));

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-8">
      <div>
        <Link href="/" className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline mb-3">
          <ArrowLeft size={14} /> 返回全二手装机矩阵
        </Link>
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-6 rounded bg-red-500" />
          <h1 className="text-2xl font-bold text-slate-900">二手行情口径与验机指南</h1>
          <span className="chip bg-red-50 text-red-700 border border-red-200">采集 {USED_PRICE_DATE}</span>
        </div>
        <p className="text-sm text-slate-500 mt-2 max-w-3xl leading-relaxed">
          站内全部二手价格来自 2026 年 12 月中下旬闲鱼实采挂牌、论坛自述成交、华强北走访与二手显卡周报（W50，12/11 近七日成交均价），
          取「成交中位价」，并给出合理区间与采样来源。全部型号为正规消费级零售产品，<b>不含 Xeon E3/E5、ES/QS 工程片、魔改卡等洋垃圾</b>。
          挂价不等于成交价，成色与保固个体差异大，下单前请按当日实盘复核。
        </p>
        <div className="mt-3 flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 max-w-3xl">
          <Info size={14} className="shrink-0 mt-0.5" />
          <span>行情是「二手/拆机报价 + 论坛实际成交」混合口径，非平台官方统一成交明细；价格按周波动，尤其内存、SSD、显卡。本页用于预算决策，不构成交易保证。</span>
        </div>
      </div>

      {/* 一、平台总账 */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <TrendingDown size={18} className="text-red-600" /> 一、为什么现在要算「平台总账」，而不是单看哪件便宜
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          2026 年 12 月最反直觉的现象：<b>CPU 和主板在跌，内存和固态在涨</b>。拆机 DDR5 主板跌到 89~199 元，但 DDR5 16G×2 套条二手仍要约 ¥2650；
          LGA1700 的 DDR4 板涨到 ¥400~730，而 H110/B360/B450 等老 DDR4 板只要 ¥50~190，配 16G 双通道约 ¥350。
          <b>把「板 + U + 内存」放一起算，DDR3 老平台仍是最省钱的合法路线</b>。
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {platform.map((p, i) => {
            const mb = p.build.motherboard as UsedPart<Extract<Part, { category: 'motherboard' }>>;
            const cpu = p.build.cpu as UsedPart<Extract<Part, { category: 'cpu' }>>;
            const ram = p.build.ram as UsedPart<Extract<Part, { category: 'ram' }>>;
            return (
              <Link key={p.memoryType} href={`/?mb=${p.build.motherboard?.id}`}
                className={`card p-4 hover:border-red-300 transition-colors ${i === 0 ? 'border-red-300 bg-red-50/30' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{p.memoryType} 平台</span>
                  {i === 0 && <span className="chip bg-red-600 text-white">最省钱</span>}
                </div>
                <div className="text-2xl font-bold text-red-600 num mt-2">{yen(p.total)} <span className="text-xs font-normal text-slate-500">整机最低</span></div>
                <div className="text-xs text-slate-600 mt-2 space-y-0.5 num">
                  <div>主板 {yen(mb.price)} · {mb.name}</div>
                  <div>CPU {yen(cpu.price)} · {cpu.name}</div>
                  <div>内存 {yen(ram.price)} · {ram.modules}</div>
                  <div className="pt-1 border-t border-slate-200 font-semibold">板+U+内存合计 {yen(mb.price + cpu.price + ram.price)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 二、推荐档 */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">二、全二手省钱推荐档（全部 0 冲突可装机）</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">档位</th>
                  <th className="th">主板 + CPU</th>
                  <th className="th">内存 / 硬盘</th>
                  <th className="th">显卡 / 电源</th>
                  <th className="th w-28">二手合计</th>
                  <th className="th w-24">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {USED_RECOMMENDS.map((r) => {
                  const v = usedValidateBuild(r.parts).filter((i) => i.level === 'error');
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="td">
                        <div className="font-semibold text-slate-900">{r.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{r.subtitle}</div>
                      </td>
                      <td className="td text-xs">
                        {r.parts.motherboard?.name}<br /><span className="text-slate-500">{r.parts.cpu?.name}</span>
                      </td>
                      <td className="td text-xs">{r.parts.ram?.modules}<br /><span className="text-slate-500">{r.parts.ssd?.capacityGb}G {r.parts.ssd?.interfaceType}</span></td>
                      <td className="td text-xs">{r.parts.gpu ? `${r.parts.gpu.name} / ${r.parts.psu?.wattage}W` : `核显点亮 / ${r.parts.psu?.wattage}W`}</td>
                      <td className="td text-base font-bold text-red-600 num">{yen(usedTotalPrice(r.parts))}</td>
                      <td className="td">
                        <Link href={`/?preset=${r.id}`} className="text-xs text-blue-700 hover:underline">
                          {v.length ? `${v.length} 冲突` : '载入装机 →'}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 三、数据采样来源 */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">三、价格采样来源（可追溯）</h2>
        <div className="card p-4">
          <div className="text-xs text-slate-500 mb-2">共 {USED_CATEGORY_ORDER.reduce((n, c) => n + USED_CATALOG[c].length, 0)} 款在库二手型号，{USED_BOARD_CPU_PAIRS.length} 组已核对板 U 组合：</div>
          <div className="text-xs text-slate-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 mb-3 leading-relaxed">
            <b>覆盖范围与入库门槛</b>：主板收录 <b>{USED_CATALOG.motherboard.length} 款</b>，覆盖 2014 年以来 6 大物理插槽（LGA1150 / LGA1151 分 6-7 代与 8-9 代两套 BIOS 平台 / LGA1200 / LGA1700 / AM4 / AM5）与 30 个常见芯片组（H81/B85/H97/Z97、H110/B150/B250/H170、H310/B360/B365/Z390、H410/H510/B460/B560/Z590、H610/B660/B760/Z690/Z790、A320/B350/B450/X470/B550/X570、A620/B650）；
            CPU 收录 <b>{USED_CATALOG.cpu.length} 款</b>常用零售型号，全部满足<b>基础主频 ≥2.5GHz、≥4 线程</b>（日常办公 + 轻度 LOL / CF 不卡）；LGA1851（Core Ultra 200S）二手流通极少，如需该平台请看「全新价版」。
            未收录魔改 BIOS 板、联想/戴尔非标供电拆机板与 Xeon/E3/E5/ES/QS 工程片，避免买回去点不亮或烧板。
          </div>
          <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
            {sources.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
            主要交叉信源：什么值得买硬件价格日报 / 二手显卡行情周报 W50（2026-12-11 近七日成交均价）/ 第一财经 12-24 华强北走访 /
            澎湃新闻 12-17 华强北二手内存调查 / NGA 12 月闲鱼实出帖 / vramglass 闲鱼价格追踪（12-26）。
          </div>
        </div>
      </section>

      {/* 四、验机避坑 */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert size={18} className="text-red-600" /> 四、全二手必做的验机清单
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { title: 'CPU：只收正规零售，拒绝洋垃圾', body: '不收 Xeon E3/E5、ES/QS 工程片与涂码 U。核对顶盖刻字与针脚，四代硅脂 U 避免顶盖凹陷；上机 CPU-Z 压力测试看频率与温度。特别提醒：闲鱼 5600G 30 条样本中 13 条为 ES/坏件/缩肛/联想带锁，必须 CPU-Z 认正式版 + 双通道点亮再确认。' },
            { title: '主板：封码 + BIOS + 供电三查', body: '99 元级电商整机拆机板存在网吧封机器码风险，付款前索要实拍开机与背面 SN。警惕联想 10pin 非标供电板与刷魔改 BIOS 的 B250/H110（买回去上 8/9 代或 E3 不稳）；13/14 代需 BIOS ≥0x12B；B350/B450 上 Zen3 需先刷 New BIOS。本清单已按供电剔除压不住的 U。' },
            { title: '内存：必须 Non-ECC UDIMM', body: 'i5-4590 / H81 / B85 与消费级 B760 / B450 全部不支持服务器 ECC RDIMM，插上点不亮。DDR3 认准 1.5V 台式机条，尽量对称双通道同批次；到手 MemTest86 跑一轮零报错再确认收货。' },
            { title: '显卡：一律按矿卡价谈', body: 'SN 查出厂与保固、看螺丝防拆贴与金手指/鳍片油灰，GPU-Z 核核心代号与显存规格防刷 ID，FurMark 烤 15~30 分钟看显存错误计数与热点温度；显存错误不为 0 直接退。30 系与 RX 5700/580 矿卡概率高。' },
            { title: '硬盘：防清零盘与扩容盘', body: '远低于行情的「全新未拆封 0 通电」企业盘默认按清零盘处理。CrystalDiskInfo 查通电时间与次数是否矛盾，DiskGenius 全盘扫坏道，H2testw 全盘写入防扩容；包装盒、盘体、软件三处 SN 合一。' },
            { title: '电源 / 散热 / 机箱：唯一不建议贪便宜的地方', body: '电源只买品牌拆机、看铭牌「额定功率」而非峰值，检查防拆贴与出厂日期（尽量 ≤6 年），杂牌虚标电源可能带走整机。大霜塔 20 元档多为四热管假货，认准六热管且扣具齐全；塔扇装前先量机箱限高与显卡限长。' },
          ].map((item) => (
            <div key={item.title} className="card p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <AlertTriangle size={15} className="text-amber-600 shrink-0" /> {item.title}
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 五、购买顺序 */}
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 size={18} className="text-emerald-600" /> 五、二手件下单顺序（老玩家经验）
        </h2>
        <div className="card p-4 text-sm text-slate-700 leading-relaxed">
          ① <b>存储先定</b>（消耗品，放着不坏，跌了也不亏用途）→ ② <b>内存先下手</b>（坏的概率最低，插上即测）→
          ③ <b>CPU / 显卡</b>（CPU 已在下行、显卡中低端逆势涨，看准就入）→ ④ <b>电源 / 散热 / 机箱</b>（波动最小，按整机功率配齐）→
          ⑤ <b>主板最后买</b>（二手库存板放久了也可能坏，等 U 与内存到手能一起上机实测再挑）。
        </div>
      </section>
    </div>
  );
}
