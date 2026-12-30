import type { Metadata } from 'next';
import './globals.css';
import { Nav } from '@/components/Nav';
import { PRICE_UPDATED_AT } from '@/data/catalog';
import { USED_PRICE_DATE } from '@/data/usedCatalog';

export const metadata: Metadata = {
  title: '装机单 · 全二手省钱 DIY 主机与实时报价',
  description: '2026 年 12 月二手成交价驱动的主板核心多列联动装机矩阵，Intel / AMD 同级 CPU 对比、板 U 匹配清单与实时兼容校验',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col">
        <Nav priceDate={USED_PRICE_DATE} />
        <main className="flex-1 max-w-[1920px] w-full mx-auto px-4 md:px-6 py-5">{children}</main>
        <footer className="border-t border-slate-200 bg-white/70 text-xs text-slate-500 py-4 px-6">
          <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>装机单 · 首页为全二手成交价（采集 {USED_PRICE_DATE}），全新价版见「全新价矩阵」（{PRICE_UPDATED_AT}）；均为真实零售型号，可在报价单改价</span>
            <span>兼容校验：板 U 匹配清单 / 内存代际 / 硬盘接口 / 板型 / 显卡限长 / 散热限高 / 电源功率</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
