import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { directionIds, directions, type DirectionId } from '@/components/directions/data';
import { DirectionView } from '@/components/directions/direction-view';

type Props = { params: Promise<{ direction: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return directionIds.map((direction) => ({ direction }));
}

function find(id: string) {
  return directions[id as DirectionId] as (typeof directions)[DirectionId] | undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const direction = find((await params).direction);
  return { title: direction?.name, description: direction?.idea };
}

export default async function DirectionPage({ params }: Props) {
  const direction = find((await params).direction);
  if (!direction) notFound();
  return <DirectionView direction={direction} />;
}
