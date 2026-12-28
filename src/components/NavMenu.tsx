'use client';

import { usePathname } from 'next/navigation';
import localFont from 'next/font/local';
import { requestMerchant } from '@/src/components/merchantStore';

const SECTIONS = ['Resume', 'Portfolio', 'About Me']; // same order as ITEMS

const gameBoyFont = localFont({
  src: '../../app/fonts/GameCube.ttf',
  display: 'swap',
});

const PAGES = [
  { href: '/', label: 'Home' },
  { href: '/tent', label: 'Tent' },
  { href: '/jukebox', label: 'Jukebox' },
  { href: '/attic', label: 'Attic' },
];

export default function NavMenu() {
  const pathname = usePathname();
  const go = (href: string, section: number | null = null) => {
  if (document.body.dataset.transitioning) return;
    requestMerchant(section);
    window.dispatchEvent(new CustomEvent('app:navigate', { detail: href }));
  };
  return (
    <nav
      className={`${gameBoyFont.className} absolute top-6 left-[5%] w-[90%] h-auto flex flex-col gap-3 p-4 bg-black/25 rounded-lg pointer-events-auto`}
    >
      {PAGES.map((page) => {
        const active = pathname === page.href;
        return (
          <button
            key={page.href}
            onClick={() => go(page.href)}
            aria-current={active ? 'page' : undefined}
            className="relative isolate rounded py-2 text-2xl text-white tracking-wider cursor-pointer hover:bg-white/10"
          >
            {active && <span className="absolute inset-0 rounded bg-white animate-nav-pulse" />}
            {/* Inverts to dark as the white fills in */}
            <span className="relative mix-blend-difference">{page.label}</span>
          </button>
        );
      })}
      <div className="border-t border-white/30" />
      {SECTIONS.map((label, i) => (
        <button
          key={label}
          onClick={() => go('/tent', i)}
          className="rounded py-2 text-xl text-white tracking-wider cursor-pointer hover:bg-white/10"
        >
          {label}
        </button>
      ))}
    </nav>
  );
}