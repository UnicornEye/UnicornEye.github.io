'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const PdfPreview = dynamic(() => import('@/src/components/PdfPreview'), {
  ssr: false,
});

export default function PaperStack({
  file,
  initialRatio,
  selected,
}: {
  file: string;
  initialRatio: number; // width / height, used until the PDF loads
  selected: boolean;
}) {
  const [ratio, setRatio] = useState(initialRatio);

  return (
    <div
      className="flex-1 min-h-0 w-full flex items-center justify-center"
      style={{ containerType: 'size' }}
    >
      <div
        className="relative"
        style={{ width: `min(85cqw, ${85 * ratio}cqh)`, aspectRatio: ratio }}
      >
        <div className="absolute inset-0 translate-x-4 translate-y-4 bg-zinc-500 border-2 border-black" />
        <div className="absolute inset-0 translate-x-2 translate-y-2 bg-zinc-400 border-2 border-black" />
        <div
          className={`absolute inset-0 overflow-hidden bg-white border-2 border-black ${
            selected ? 'ring-4 ring-yellow-200' : ''
          }`}
        >
          <PdfPreview file={file} onRatio={setRatio} />
        </div>
      </div>
    </div>
  );
}