import { BoardMatrix } from '@/components/BoardMatrix';

export default async function MatrixPage({
  searchParams,
}: {
  searchParams: Promise<{ mb?: string; cpu?: string }>;
}) {
  const params = await searchParams;
  return <BoardMatrix initialMb={params.mb} initialCpu={params.cpu} />;
}
