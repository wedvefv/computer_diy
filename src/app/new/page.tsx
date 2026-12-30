import { BoardMatrix } from '@/components/BoardMatrix';

/** 全新电商参考价版（保留原主板核心矩阵） */
export default async function NewBuildPage({
  searchParams,
}: {
  searchParams: Promise<{ mb?: string; cpu?: string }>;
}) {
  const params = await searchParams;
  return <BoardMatrix initialMb={params.mb} initialCpu={params.cpu} />;
}
