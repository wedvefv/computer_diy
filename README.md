# diannao_diy · 二手 DIY 主机选配矩阵

基于 Next.js 15 + React 19 + TypeScript + Tailwind CSS 的本地 mock 装机工具，聚焦「内存/存储高价下用真实二手配件尽可能省钱且保证兼容」。

## 核心特性

- **主板主线 8 列联动**：主板 → CPU → 内存 → 独显 → 硬盘 → 电源 → 散热 → 机箱，每列仅列兼容型号并按成交中位价升序
- **显式板 U 匹配清单**：250 组逐板核对组合，覆盖 2014 年以来 6 大插槽（LGA1150 / LGA1151 分 6-7 代与 8-9 代 / LGA1200 / LGA1700 / AM4 / AM5）与 30 个主流芯片组
- **CPU 硬门槛**：均为正规消费级零售型号，基础主频 ≥2.5GHz、≥4 线程，排除 Xeon / ES / QS，满足办公、Excel、轻度 LOL/CF
- **二手成交价口径**：44 块主板、43 颗 CPU，附成交区间、采样来源与验机提示；硬盘 240G 起步
- **Excel 手感报价**：吸底总成本、改价明细、复制清单、CSV 导出

## 运行

```bash
npm install
npm run dev
# 或生产模式
npm run build && npm run start
```

访问 `http://localhost:3000`。

## 校验

```bash
npm run verify:data   # 价格/CPU 门槛/板 U 清单/全列升序/逐项切换校验
npm run typecheck     # TypeScript 类型检查
npm run build         # 生产构建
```

行情采样日期：2026-12-30，为闲鱼/二手显卡周报等公开渠道的成交中位价参考，实际下单前请按验机提示核对 SMART、通电与外观。
