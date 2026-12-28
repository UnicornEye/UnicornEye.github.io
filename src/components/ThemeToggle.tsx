"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const playSound = () => {
    const audio = new Audio('/sounds/toggletheme.wav');
    
    // Play the sound
    audio.play().catch((error) => {
      console.error("Playback failed. Browser policy might require user interaction first:", error);
    });
  };

  if (!mounted) return <div className="w-6 h-6" />;

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => 
        {
            playSound();
            setTheme(isDark ? "light" : "dark")
        }}
      // 1. added 'group' to listen to mouse hover events on the button
      className="pointer-events-auto group transition-transform duration-200 active:scale-95 flex items-center justify-center p-2 cursor-pointer"
      aria-label="Toggle theme"
    >
      {isDark ? (
        <svg 
          xmlns="http://w3.org" 
          viewBox="0 0 24 24" 
          // 2. Added group-hover:opacity-70 to dim the white icon natively on hover
          className="w-6 h-6 fill-current text-white group-hover:opacity-70 transition-opacity duration-200"
        >
          <path d="M21.752 15.002A9 9 0 0 1 12 21.75c-4.962 0-9-4.038-9-9 0-4.146 2.808-7.64 6.643-8.625.422-.108.832.222.812.658-.02.433-.03.873-.03 1.323 0 5.514 4.486 10 10 10 .45 0 .89-.01 1.322-.03.437-.02.767.39.659.812Z" />
        </svg>
      ) : (
        <svg 
          xmlns="http://w3.org" 
          fill="none" 
          viewBox="0 0 24 24" 
          strokeWidth={2.5} 
          // 3. Handled the stroke lines exactly the same way to ensure uniformity
          className="w-6 h-6 stroke-current text-white group-hover:opacity-70 transition-opacity duration-200"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m0 13.5V21M4.22 4.22l1.59 1.59m12.38 12.38l1.59 1.59M3 12h2.25m13.5 0H21M4.22 19.78l1.59-1.59M17.62 6.38l1.59-1.59M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
        </svg>
      )}
    </button>
  );
}
