'use client';

import { useState } from 'react';

export default function ScreenEffectToggle() {
  const [isOn, setIsOn] = useState(true);

  const toggle = () => {
    setIsOn(!isOn);
    document.documentElement.dataset.screenEffect = isOn ? 'off' : 'on';
  };

  return (
    <button
      onClick={toggle}
      aria-pressed={isOn}
      aria-label="Toggle screen effect"
      title="Screen effect"
      className={`p-2 rounded-full cursor-pointer text-white hover:bg-white/10 ${
        isOn ? '' : 'opacity-40'
      }`}
    >
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
        {[3, 10, 17].map((x) =>
          [3, 10, 17].map((y) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" />
          ))
        )}
      </svg>
    </button>
  );
}