'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Cpu, Layers, CircuitBoard, MonitorPlay, Grid3X3, ShieldCheck,
  ShieldAlert, Coins,
} from 'lucide-react';

const NAV = [
  { href: '/', label: '全二手省钱装机', icon: Coins },
  { href: '/used-guide', label: '二手行情与验机', icon: ShieldAlert },
  { href: '/new', label: '全新价矩阵', icon: Grid3X3 },
  { href: '/pairs', label: '板 U 匹配库', icon: ShieldCheck },
  { href: '/cpus', label: 'CPU 对比', icon: Cpu },
  { href: '/motherboards', label: '主板适配', icon: CircuitBoard },
  { href: '/gpus', label: '显卡行情', icon: MonitorPlay },
];

export function Nav({ priceDate }: { priceDate: string }) {
  const pathname = usePathname();
  return (
    <header className="bg-[#0b1220] text-white sticky top-0 z-40 shadow-md">
      <div className="max-w-[1920px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center font-bold text-white text-sm">装机</span>
            <span className="flex flex-col leading-tight">
              <span className="font-semibold tracking-wide text-[15px]">DIY 装机单</span>
              <span className="text-[10px] text-slate-400 tracking-widest">USED PC BUILDER</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                    active ? 'bg-red-700 text-white font-medium' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}>
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-400 shrink-0">
          <Layers size={14} className="text-red-400" />
          <span>二手成交价采集 {priceDate} · 真实可装</span>
        </div>
      </div>
    </header>
  );
}
