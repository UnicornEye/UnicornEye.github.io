'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

// Kept in memory only, so it survives page changes but not a refresh
let birdShot = false;

export function markBirdShot() {
  birdShot = true;
}

export default function DuckRoast() {
  // Remember what happened before this visit
  const [show] = useState(() => birdShot);

  // Then reset, so only shots from this visit count toward the next one
  useEffect(() => {
    birdShot = false;
  }, []);

  if (!show) return null;

  return (
    <Image
      src="/s_duckroast.svg"
      alt="Roast duck"
      fill
      priority
      className="object-contain pointer-events-none"
    />
  );
}