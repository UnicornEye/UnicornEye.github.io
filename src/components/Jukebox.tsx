'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useTransitionNavigate } from '@/src/components/Transition';
import { getMasterVolume } from '@/src/components/masterVolume';
import MusicNotes from '@/src/components/MusicNotes';

export default function Jukebox() {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useTransitionNavigate();
  const imageRef = useRef<HTMLImageElement | null>(null);
  const soundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    soundRef.current = new Audio('/sounds/snd_jukebox.wav');
    const img = new window.Image();
    img.onload = () => (imageRef.current = img);
    img.src = '/s_exit.svg';
  }, []);

  const playSound = () => {
    const sound = soundRef.current?.cloneNode() as HTMLAudioElement | undefined;
    if (!sound) return;
    sound.volume = 0.5*getMasterVolume();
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
    ctx.drawImage(img, (rect.width - w) / 2, (rect.height - h) / 2, w, h);

    const x = Math.floor(e.clientX - rect.left);
    const y = Math.floor(e.clientY - rect.top);
    return ctx.getImageData(x, y, 1, 1).data[3] > 20;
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
        if (!isPointOpaque(e)) return;
        //playSound();
        navigate('/jukebox', e.currentTarget); // no target, so it fades
      }}
      className={`absolute bottom-4 left-4 w-70 h-70 pointer-events-auto ${
        isHovered ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <Image
        src={isHovered ? '/s_jukeboxSelect.svg' : '/s_jukebox.svg'}
        alt="jukebox"
        fill
        className="object-contain pointer-events-none"
        priority
      />
      <MusicNotes />
    </div>
  );
}