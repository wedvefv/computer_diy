import { Builder } from '@/components/Builder';

export default async function WorkbenchPage({
  searchParams,
}: {
  searchParams: Promise<{ cpu?: string; mb?: string; gpu?: string }>;
}) {
  const params = await searchParams;
  return <Builder initialCpu={params.cpu} initialMb={params.mb} initialGpu={params.gpu} />;
}
