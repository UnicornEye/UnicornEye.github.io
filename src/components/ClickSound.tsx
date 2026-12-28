'use client';

import { useEffect } from 'react';
import { getMasterVolume } from '@/src/components/masterVolume';

export default function ClickSound() {
  useEffect(() => {
    const click = new Audio('/sounds/mouse_click.wav');

    const play = (e: MouseEvent) => {
      if (e.button !== 0) return;
      if (!(e.target as Element).closest('.custom-cursor-area')) return;

      const sound = click.cloneNode() as HTMLAudioElement;
      sound.volume = 0.5*getMasterVolume();
      sound.play().catch(() => {});
    };

    window.addEventListener('mousedown', play);
    return () => window.removeEventListener('mousedown', play);
  }, []);

  return null;
}