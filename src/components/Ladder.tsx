'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useTransitionNavigate } from '@/src/components/Transition';
import { getMasterVolume } from '@/src/components/masterVolume';

// Position and size of the ladder
const PLACEMENT = 'top-[5%] left-[20%] w-24 h-48';
export default function Ladder({
  to = '/attic',
  className = PLACEMENT,
  rotation = 0,
}: {
  to?: string;
  className?: string;
  rotation?: number; // degrees
}) {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useTransitionNavigate();
  const imageRef = useRef<HTMLImageElement | null>(null);
  const soundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    soundRef.current = new Audio('/sounds/cloth_woosh.wav');
    const img = new window.Image();
    img.onload = () => (imageRef.current = img);
    img.src = '/s_ladder.svg';
  }, []);

  const playSound = () => {
    const sound = soundRef.current?.cloneNode() as HTMLAudioElement | undefined;
    if (!sound) return;
    sound.volume = 0.5 * getMasterVolume();
    sound.play().catch(() => {});
  };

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
    ctx.translate(rect.width / 2, rect.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);

    return ctx.getImageData(e.clientX - rect.left, e.clientY - rect.top, 1, 1).data[3] > 20;
  };

  return (
    <div
      onMouseMove={(e) => {
        const opaque = isPointOpaque(e);
        if (opaque && !isHovered) playSound();
        setIsHovered(opaque);
      }}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        if (isPointOpaque(e)) navigate(to, e.currentTarget);
      }}
      className={`absolute ${className} z-30 pointer-events-auto ${
        isHovered ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <Image
        src={isHovered ? '/s_ladderSelected.svg' : '/s_ladder.svg'}
        alt={to === '/attic' ? 'Climb to attic' : 'Climb to tent'}
        fill
        priority
        className="object-contain pointer-events-none"
        style={{ rotate: `${rotation}deg` }}
      />
    </div>
  );
}