'use client';

import { TRACKS, useMusic } from '@/src/components/MusicProvider';
import { useEffect } from 'react';

export default function VinylSelector() {
  const { index, select } = useMusic();
  const count = TRACKS.length;
  useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    let step = 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') step = 1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') step = -1;
    if (!step) return;

    e.preventDefault();
    select((index + step + count) % count);
  };

  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}, [index, count, select]);

  return (
    <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
      {TRACKS.map((track, i) => {
        // Position relative to the current song, wrapping around
        let offset = (i - index + count) % count;
        if (offset > count / 2) offset -= count;
        const selected = offset === 0;
        const visible = Math.abs(offset) <= 1;

        return (
          <button
            key={track.file}
            onClick={() => select(i)}
            aria-label={`Play ${track.file.replace('.wav', '')}`}
            tabIndex={visible ? 0 : -1}
            className="absolute left-1/2 top-1/2 w-[28%] aspect-square transition-all duration-300"
            style={{
              transform: `translate(${-50 + offset * 115}%, -50%) scale(${selected ? 1 : 0.75})`,
              opacity: selected ? 1 : visible ? 0.5 : 0,
              pointerEvents: visible ? 'auto' : 'none',
            }}
          >
            <img
              src={track.disk}
              alt=""
              draggable={false}
              className="w-full h-full object-contain animate-vinyl-spin"
              style={{ animationPlayState: selected ? 'running' : 'paused' }}
            />
          </button>
        );
      })}
    </div>
  );
}