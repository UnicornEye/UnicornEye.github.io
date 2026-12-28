'use client';

import { useEffect, useRef } from 'react';

interface BackgroundMusicProps {
  src: string;
  targetVolume?: number;
  fadeDurationMs?: number;
}

export default function BackgroundMusic({
  src,
  targetVolume = 0.3,
  fadeDurationMs = 2000,
}: BackgroundMusicProps) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  // Track playback and gesture state across renders
  const userInteractedRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);

  useEffect(() => {
    // 1. Create Web Audio Context & Gain Node
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const gainNode = ctx.createGain();

    // Start gain at 0 for fade-in
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.connect(ctx.destination);

    audioCtxRef.current = ctx;
    gainNodeRef.current = gainNode;

    // 2. Playback routine
    const playAudio = () => {
      if (
        !audioCtxRef.current ||
        !audioBufferRef.current ||
        !gainNodeRef.current ||
        isPlayingRef.current
      ) {
        return;
      }

      // Resume context if suspended
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const source = audioCtxRef.current.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.loop = true; // Sample-exact gapless loop
      source.connect(gainNodeRef.current);

      const currentTime = audioCtxRef.current.currentTime;
      gainNodeRef.current.gain.setValueAtTime(0, currentTime);
      gainNodeRef.current.gain.linearRampToValueAtTime(
        targetVolume,
        currentTime + fadeDurationMs / 1000
      );

      source.start(0);
      sourceNodeRef.current = source;
      isPlayingRef.current = true;
    };

    // 3. User interaction handler
    const handleUserGesture = () => {
      userInteractedRef.current = true;

      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().then(() => {
          if (audioBufferRef.current) playAudio();
        });
      } else if (audioBufferRef.current) {
        playAudio();
      }

      // Cleanup gesture listeners once clicked
      window.removeEventListener('pointerdown', handleUserGesture, { capture: true });
      window.removeEventListener('keydown', handleUserGesture, { capture: true });
    };

    // Listen for interaction immediately
    window.addEventListener('pointerdown', handleUserGesture, { capture: true });
    window.addEventListener('keydown', handleUserGesture, { capture: true });

    // 4. Load Audio File
    fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        return res.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        audioBufferRef.current = buffer;

        // If the user already clicked while the file was downloading, start immediately
        if (userInteractedRef.current || ctx.state === 'running') {
          playAudio();
        }
      })
      .catch((err) => {
        console.error(`[BackgroundMusic] Error loading sound at "${src}":`, err);
      });

    // 5. Cleanup on route change or component unmount
    return () => {
      window.removeEventListener('pointerdown', handleUserGesture, { capture: true });
      window.removeEventListener('keydown', handleUserGesture, { capture: true });

      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.stop();
        } catch {
          // Ignore if already stopped
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, [src, targetVolume, fadeDurationMs]);

  return null;
}