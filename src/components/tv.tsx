'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';

const LINK = 'https://youtu.be/_1rGrB9sp3Q'; // replace with your link
const PLACEMENT = 'bottom-[20%] left-[35%] w-80 h-80'; // position and size

export default function TV() {
  const [isHovered, setIsHovered] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => (imageRef.current = img);
    img.src = '/s_tv.svg';
  }, []);

  const isPointOpaque = (e: React.MouseEvent<HTMLDivElement>) => {
    const img = imageRef.current;
    if (!img) return false;

    const rect = e.currentTarget.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = rect.width;
    canvas.height = rect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Match object-contain
    const scale = Math.min(rect.width / img.width, rect.height / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (rect.width - w) / 2, (rect.height - h) / 2, w, h);

    return ctx.getImageData(e.clientX - rect.left, e.clientY - rect.top, 1, 1).data[3] > 20;
  };

  return (
    <div
      onMouseMove={(e) => setIsHovered(isPointOpaque(e))}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        if (isPointOpaque(e)) window.open(LINK, '_blank', 'noopener,noreferrer');
      }}
      className={`absolute ${PLACEMENT} z-30 pointer-events-auto ${
        isHovered ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <Image
        src="/s_tv.svg"
        alt="TV link"
        fill
        priority
        className="object-contain pointer-events-none"
      />
    </div>
  );
}