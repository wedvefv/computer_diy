import { UsedBuilder } from '@/components/UsedBuilder';

/** 首页：全二手成交价 · 主板核心省钱装机矩阵 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ mb?: string; preset?: string }>;
}) {
  const params = await searchParams;
  return <UsedBuilder initialMb={params.mb} initialPreset={params.preset} />;
}
