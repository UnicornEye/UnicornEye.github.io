'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { setMasterVolume } from '@/src/components/masterVolume';

export const TRACKS = [
  { file: 'Arpilai.wav', disk: '/s_arpilaidisk.svg', noteMs: 666 },
  { file: 'Autolycus.wav', disk: '/s_autolycusdisk.svg', noteMs: 700 },
  { file: 'Cmon, Mister Knight!.wav', disk: '/s_knightdisk.svg', noteMs: 460 },
  { file: 'Grove.wav', disk: '/s_grovedisk.svg', noteMs: 1200 },
  { file: 'Inn.wav', disk: '/s_shopdisk.svg', noteMs: 600 },
  { file: 'NanoDefender.wav', disk: '/s_defdisk.svg', noteMs: 375 },
  { file: 'PigmentMemory.wav', disk: '/s_memorydisk.svg', noteMs: 500 },
  { file: 'doge.wav', disk: '/s_dogedisk.svg', noteMs: 800 },
];

const MusicContext = createContext({
  index: 4,
  select: (_: number) => {},
  volume: 1,
  setVolume: (_: number) => {},
});
export const useMusic = () => useContext(MusicContext);

export default function MusicProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [index, setIndex] = useState(4); // Inn.wav
  const [volume, setVolume] = useState(1);
  const volumeRef = useRef(1);
  const current = useRef<{ audio: HTMLAudioElement; fade: number } | null>(null);
  const inside = pathname === '/tent' || pathname === '/jukebox';
  const file =
  pathname === '/attic' ? null : inside ? TRACKS[index].file : 'Arpilai.wav';
  
  useEffect(() => {
    setMasterVolume(volume);
    volumeRef.current = volume;
    const track = current.current;
    if (track) track.audio.volume = track.fade * volume;
  }, [volume]);

 useEffect(() => {
    if (!file) return; // silence

    const audio = new Audio(encodeURI(`/sounds/${file}`));
    audio.loop = true;
    audio.volume = 0;
    const track = { audio, fade: 0 };
    current.current = track;
    let fadeIn: ReturnType<typeof setInterval>;
    let cancelled = false;

    const start = () => {
      audio.play().then(() => {
        window.removeEventListener('pointerdown', start);
        if (cancelled) return;
        clearInterval(fadeIn);
        fadeIn = setInterval(() => {
          track.fade = Math.min(1, track.fade + 0.05);
          audio.volume = track.fade * volumeRef.current;
          if (track.fade === 1) clearInterval(fadeIn);
        }, 150);
      }).catch(() => {});
    };

    window.addEventListener('pointerdown', start);
    start();

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', start);
      clearInterval(fadeIn);
      const fadeOut = setInterval(() => {
        track.fade = Math.max(0, track.fade - 0.1);
        audio.volume = track.fade * volumeRef.current;
        if (track.fade === 0) {
          audio.pause();
          clearInterval(fadeOut);
        }
      }, 50);
    };
  }, [file]);

  return (
    <MusicContext.Provider value={{ index, select: setIndex, volume, setVolume }}>
      {children}
    </MusicContext.Provider>
  );
}