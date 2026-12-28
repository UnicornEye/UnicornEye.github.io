'use client';

import { useState, useEffect, useRef } from 'react';
import { markBirdShot } from '@/src/components/DuckRoast';
import { getMasterVolume } from '@/src/components/masterVolume';
const REF_FPS = 120;     // set to YOUR monitor's refresh rate
const BASE_WIDTH = 858; // set to the game area's width on your computer

const SPRITES = [
  ...['s_duck0', 's_duck1', 's_duck2', 's_pigeon'].flatMap((type) =>
    ['forward', 'backward', 'shot', 'die'].map((pose) => `/${type}${pose}.svg`)
  ),
  '/s_score.svg',
  '/s_scorespecial.svg',
];

interface Bird {
  id: number;
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  size: number;
  state: 'flying' | 'shot' | 'dying';
  duckType: string;
}

interface ScorePopup {
  id: number;
  x: number;
  y: number;
  opacity: number;
  svgName: string;
}

interface BirdGameProps {
  onScoreChange?: (newScore: number) => void;
}

import localFont from 'next/font/local';

const teletactile = localFont({
  src: '../../app/fonts/Teletactile.ttf',
  display: 'block',
});

export default function BirdGame({ onScoreChange }: BirdGameProps) {
  const [objects, setObjects] = useState<Bird[]>([]);
  const [scorePopups, setScorePopups] = useState<ScorePopup[]>([]);
  const [isFlashing, setIsFlashing] = useState(false);
  const [score, setScore] = useState(0);
  const spritesRef = useRef<HTMLImageElement[]>([]);

  useEffect(() => {
    spritesRef.current = SPRITES.map((src) => {
      const img = new window.Image();
      img.src = src;
      return img;
    });
  }, []);
  const nextIdRef = useRef(0);
  const nextPopupIdRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Audio references
  const gunshotSoundRef = useRef<HTMLAudioElement | null>(null);

  // Track last time cursor hovered over a target
  const lastHoverTimeRef = useRef<number>(0);

  // Initialize audio elements
  useEffect(() => {
    gunshotSoundRef.current = new Audio('/sounds/gunshot.wav');
  }, []);

  // 1. Spawning Loop
  useEffect(() => {
    const spawnInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!containerRef.current) return;

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;
      const size = (Math.floor(Math.random() * 20) + 50) * (containerWidth / BASE_WIDTH);
      const dir = Math.random();

      setObjects((prev) => {
        if (prev.length >= 20) return prev;

        const hasPigeon = prev.some((b) => b.duckType === 's_pigeon');

        let chosenType: string;
        if (!hasPigeon && Math.random() < 0.05) {
          chosenType = 's_pigeon';
        } else {
          const duckVariants = ['s_duck0', 's_duck1', 's_duck2'];
          chosenType = duckVariants[Math.floor(Math.random() * duckVariants.length)];
        }

        const newObject: Bird = {
          id: nextIdRef.current++,
          x: dir > 0.66 ? 0 : dir > 0.33 ? containerWidth : containerWidth * 0.5,
          y: dir > 0.33 ? containerHeight * 0.4 * Math.random() : containerHeight * 0.6,
          speedX: (dir > 0.66 ? 1 : dir > 0.33 ? -1 : dir > 0.15 ? -0.5 : 0.5) * (Math.random() * 3 + 1.5),
          speedY: -1 * (Math.random() * 0.5 + 1),
          size,
          state: 'flying',
          duckType: chosenType,
        };

        return [...prev, newObject];
      });
    }, 500);

    return () => clearInterval(spawnInterval);
  }, []);

  // 2. Animation & Physics Loop
  useEffect(() => {
    let animationFrameId: number;
    let last = performance.now();

    const updatePositions = (now: number) => {
      if (!containerRef.current) return;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      // How many of your computer's frames have passed
      const elapsed = Math.max(0, Math.min(now - last, 100));
      last = now;
      const frames = (elapsed / 1000) * REF_FPS;
      const step = frames * (width / BASE_WIDTH); // also scales with screen size
      if (!containerRef.current) return;
      setObjects((prevObjects) =>
        prevObjects
          .map((obj) => {
            if (obj.state === 'shot') {
              return obj;
            }

            if (obj.state === 'dying') {
              return {
                ...obj,
                x: obj.x,
                y: obj.y + 3 * step,
              };
            }

            return {
              ...obj,
              x: obj.x + obj.speedX * step,
              y: obj.y + obj.speedY * step,
            };
          })
          .filter((obj) => {
            if (obj.state === 'dying') {
              return obj.y <= height;
            }

            return (
              obj.x >= -obj.size &&
              obj.x <= width &&
              obj.y >= -obj.size &&
              obj.y <= height
            );
          })
      );

      setScorePopups((prevPopups) =>
        prevPopups
          .map((popup) => ({
            ...popup,
            y: popup.y - step,
            opacity: popup.opacity - 0.02 * frames,
          }))
          .filter((popup) => popup.opacity > 0)
      );

      animationFrameId = requestAnimationFrame(updatePositions);
    };

    animationFrameId = requestAnimationFrame(updatePositions);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const flashTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerFlash = () => {
    setIsFlashing(true);

    if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);

    flashTimeoutRef.current = setTimeout(() => {
      setIsFlashing(false);
    }, 50);
  };

  const playSound = (audio: HTMLAudioElement | null) => {
    if (!audio) return;
    const soundInstance = audio.cloneNode() as HTMLAudioElement;
    soundInstance.volume = 0.5*getMasterVolume();
    soundInstance.play().catch(() => {});
  };

  const handleShotAttempt = () => {
    triggerFlash();
    playSound(gunshotSoundRef.current);
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
  if (Date.now() - lastHoverTimeRef.current < 250) {
    e.stopPropagation(); // gunshot only, no click sound
    handleShotAttempt();
  }
};

  const handleDestroy = (id: number) => {
  const targetBird = objects.find((b) => b.id === id);
    if (!targetBird) return;

    markBirdShot();
    handleShotAttempt();

    const isPigeon = targetBird.duckType === 's_pigeon';
    const popupSvg = isPigeon ? 's_scorespecial' : 's_score';
    const pointsToAdd = isPigeon ? 5000 : 1000;

    setScorePopups((prev) => [
      ...prev,
      {
        id: nextPopupIdRef.current++,
        x: targetBird.x,
        y: targetBird.y,
        opacity: 1,
        svgName: popupSvg,
      },
    ]);

    setScore((prev) => {
      const updated = prev + pointsToAdd;
      onScoreChange?.(updated);
      return updated;
    });

    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, state: 'shot' } : obj))
    );

    setTimeout(() => {
      setObjects((prev) =>
        prev.map((obj) => (obj.id === id ? { ...obj, state: 'dying' } : obj))
      );
    }, 200);
  };

  const getDuckGraphic = (obj: Bird) => {
    let suffix = 'forward';

    if (obj.state === 'shot') {
      suffix = 'shot';
    } else if (obj.state === 'dying') {
      suffix = 'die';
    } else {
      if (Math.abs(obj.speedY) < 0.5 * Math.abs(obj.speedX)) {
        suffix = 'forward';
      } else {
        suffix = 'backward';
      }
    }

    const src = `/${obj.duckType}${suffix}.svg`;
    const isFlipped = obj.speedX < 0;

    return { src, isFlipped };
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleBackgroundClick}
      className="relative w-full h-full overflow-hidden select-none pointer-events-auto"
    >
      {score > 0 && (
        <div
          className={`${teletactile.className} absolute top-4 left-4 z-40 text-black dark:text-white text-2xl select-none pointer-events-none`}
        >
          {score}
        </div>
      )}

      {/* White Flash Overlay */}
      <div
        className={`aria-hidden absolute inset-0 bg-white pointer-events-none transition-opacity duration-50 z-50 ${
          isFlashing ? 'opacity-80' : 'opacity-0'
        }`}
      />

      {/* Target Birds */}
      {objects.map((obj) => {
        const { src, isFlipped } = getDuckGraphic(obj);
        const isInteractive = obj.state === 'flying';

        return (
          <div
            key={obj.id}
            onMouseEnter={() => {
              lastHoverTimeRef.current = Date.now();
            }}
            onMouseMove={() => {
              lastHoverTimeRef.current = Date.now();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              if (isInteractive) handleDestroy(obj.id);
            }}
            className={`absolute select-none bird-target ${
              isInteractive ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
            }`}
            style={{
              width: `${obj.size}px`,
              height: `${obj.size}px`,
              transform: `translate3d(${obj.x}px, ${obj.y}px, 0)`,
              willChange: 'transform',
            }}
          >
            <img
              src={src}
              alt="Bird Target"
              className="w-full h-full object-contain pointer-events-none"
              style={{
                transform: isFlipped ? 'scaleX(-1)' : 'none',
              }}
              draggable={false}
            />
          </div>
        );
      })}

      {/* Floating Score Indicators */}
      {scorePopups.map((popup) => (
        <div
          key={popup.id}
          className="absolute pointer-events-none select-none z-40"
          style={{
            transform: `translate3d(${popup.x}px, ${popup.y}px, 0)`,
            opacity: popup.opacity,
            willChange: 'transform, opacity',
          }}
        >
          <img
            src={`/${popup.svgName}.svg`}
            alt="Score"
            className="w-12 h-12 object-contain"
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
}