'use client';

import { useMusic } from '@/src/components/MusicProvider';

export default function VolumeSlider() {
  const { volume, setVolume } = useMusic();

  return (
    <div className="absolute top-24 left-3 flex items-center gap-2 pointer-events-auto text-white/70">
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        {volume === 0 ? (
          <path d="m22 9-6 6m0-6 6 6" />
        ) : (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            {volume > 0.5 && <path d="M19 5a10 10 0 0 1 0 14" />}
          </>
        )}
      </svg>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        aria-label="Volume"
        onChange={(e) => setVolume(Number(e.target.value))}
        onKeyDown={(e) => e.stopPropagation()}
        className="w-28 accent-[#00ff00] cursor-pointer"
      />
    </div>
  );
}