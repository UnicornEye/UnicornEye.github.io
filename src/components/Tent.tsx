'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useTransitionNavigate } from '@/src/components/Transition';
import { getMasterVolume } from '@/src/components/masterVolume';

export default function Tent() {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useTransitionNavigate();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const wooshSoundRef = useRef<HTMLAudioElement | null>(null);
  const isHoveredRef = useRef<boolean>(false);

  useEffect(() => {
    wooshSoundRef.current = new Audio('/sounds/cloth_woosh.wav');

    const img = new window.Image();
    img.src = '/s_tent.svg';
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
    };
  }, []);

  const playWooshSound = () => {
    if (!wooshSoundRef.current) return;
    const soundInstance = wooshSoundRef.current.cloneNode() as HTMLAudioElement;
    soundInstance.volume = 0.5*getMasterVolume();
    soundInstance.play().catch(() => {});
  };

  const isPointOpaque = (e: React.MouseEvent<HTMLDivElement>): boolean => {
    const imgElement = imageRef.current;
    if (!imgElement) return false;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(e.clientX - rect.left);
    const y = Math.floor(e.clientY - rect.top);

    let canvas = canvasRef.current;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvasRef.current = canvas;
    }

    if (canvas.width !== rect.width || canvas.height !== rect.height) {
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imgElement, 0, 0, rect.width, rect.height);

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    return pixel[3] > 20;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const opaque = isPointOpaque(e);

    if (opaque && !isHoveredRef.current) {
      playWooshSound();
    }

    isHoveredRef.current = opaque;
    setIsHovered(opaque);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPointOpaque(e)) return;
    //playWooshSound();
    navigate('/tent', e.currentTarget);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className={`absolute bottom-[-25px] right-[-20px] w-80 h-64 block pointer-events-auto ${
        isHovered ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <Image
        src={isHovered ? '/s_tenthover.svg' : '/s_tent.svg'}
        alt="Navigate to Gallery"
        fill
        className="object-contain pointer-events-none"
        priority
      />
    </div>
  );
}