'use client';

import dynamic from 'next/dynamic';

const Coffee3D = dynamic(
  () => import('@/components/cliente/Coffee3D').then((m) => m.Coffee3D),
  { ssr: false }
);

export function Coffee3DLoader() {
  return (
    <div className="relative aspect-square md:aspect-[4/3] w-full" style={{ background: 'transparent' }}>
      <Coffee3D />
    </div>
  );
}