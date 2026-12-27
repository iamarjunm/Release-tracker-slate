import { PublicReleaseView } from '@/components/public-release-view';

export default async function ReleasePublicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ data?: string }>;
}) {
  const { slug } = await params;
  const { data } = await searchParams;

  return <PublicReleaseView slug={slug} encodedData={typeof data === 'string' ? data : undefined} />;
}
