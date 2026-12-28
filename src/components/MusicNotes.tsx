'use client';

import { useState, useEffect, useRef } from 'react';
import { TRACKS, useMusic } from '@/src/components/MusicProvider';

const LIFE_MS = 3000; // how long each note lasts

interface Note {
  id: number;
  type: number;
  left: number;
  top: number;
  rotation: number;
  drift: number;
}

type Range = [number, number];

interface Props {
  size?: string;
  leftSide?: Range;
  rightSide?: Range;
  height?: Range;
}

const random = (min: number, max: number) => Math.random() * (max - min) + min;

export default function MusicNotes({
  size = 'w-8 h-8',
  leftSide = [10, 20],
  rightSide = [80, 90],
  height = [-15, 30],
}: Props) {
  const [notes, setNotes] = useState<Note[]>([]);
  const nextId = useRef(0);
  const { index } = useMusic();
  const spawnMs = TRACKS[index].noteMs; // time between notes, set per song

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.hidden) return;

      const note: Note = {
        id: nextId.current++,
        type: Math.floor(Math.random() * 6) + 1,
        left: Math.random() < 0.5 ? random(...leftSide) : random(...rightSide),
        top: random(...height),
        rotation: random(-30, 30),
        drift: random(-30, 30),
      };

      setNotes((prev) => [...prev, note]);
    }, spawnMs);

    return () => clearInterval(interval);
    // Ranges are left out on purpose, so re-renders don't restart the timer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spawnMs]);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {notes.map((note) => (
        <img
          key={note.id}
          src={`/s_note${note.type}.svg`}
          alt=""
          draggable={false}
          className={`absolute object-contain ${size}`}
          style={{
            left: `${note.left}%`,
            top: `${note.top}%`,
            rotate: `${note.rotation}deg`,
            ['--drift' as string]: `${note.drift}px`,
            animation: `note-float ${LIFE_MS}ms linear forwards`,
          }}
          onAnimationEnd={() =>
            setNotes((prev) => prev.filter((n) => n.id !== note.id))
          }
        />
      ))}
    </div>
  );
}