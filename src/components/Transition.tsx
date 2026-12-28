'use client';

import { createContext, useContext, useEffect, useRef } from 'react';
import { useAnimate } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';

const SPEED = 2.5; // circle speed, in screen widths per second
const FADE = 0.4; // seconds, each way

type Navigate = (href: string, circleTarget?: HTMLElement) => void;
const NavigateContext = createContext<Navigate>(() => {});
export const useTransitionNavigate = () => useContext(NavigateContext);

function waitForImages(root: HTMLElement, timeoutMs = 3000) {
  const images = Array.from(root.querySelectorAll('img'));
  const loaded = Promise.all(
    images.map((img) => img.decode().catch(() => {}))
  );
  const timeout = new Promise((resolve) => setTimeout(resolve, timeoutMs));
  return Promise.race([loaded, timeout]);
}

export default function Transition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const busy = useRef(false);
  const skipCircle = useRef(false);

  const circle = (r: number, x: number, y: number) =>
    `circle(${r}px at ${x}px ${y}px)`;

  // Distance to the farthest corner, so no time is spent off screen
  const fullRadius = (x: number, y: number, w: number, h: number) =>
    Math.hypot(Math.max(x, w - x), Math.max(y, h - y));

  const navigate: Navigate = async (href, target) => {
    if (busy.current || href === pathname) return;
    busy.current = true;
    document.body.dataset.transitioning = 'true';
    skipCircle.current = !target;
    const el = scope.current;

    if (target) {
      const root = el.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      const x = t.left + t.width / 2 - root.left;
      const y = t.top + t.height / 2 - root.top;
      const r = fullRadius(x, y, root.width, root.height);

      await animate(
        el,
        { clipPath: [circle(r, x, y), circle(0, x, y)] },
        { duration: r / (root.width * SPEED), ease: 'linear' }
      );
    } else {
      await animate(el, { opacity: 0 }, { duration: FADE, ease: 'linear' });
    }

    router.push(href);
  };

  // Reveal the page once the route has changed
  useEffect(() => {
  const reveal = async () => {
    const el = scope.current;
    await waitForImages(el);

    if ((pathname === '/tent' || pathname === '/attic') && !skipCircle.current){
      const { width: w, height: h } = el.getBoundingClientRect();
      const x = w / 2;
      const y = h / 2;
      const r = fullRadius(x, y, w, h);

      // Hide with the clip first, then undo the initial opacity: 0
      el.style.clipPath = circle(0, x, y);
      el.style.opacity = '1';

      await animate(
        el,
        { clipPath: [circle(0, x, y), circle(r, x, y)] },
        { duration: r / (w * SPEED), ease: 'linear' }
      );
      el.style.clipPath = 'none';
    } else {
      el.style.clipPath = 'none';
      await animate(el, { opacity: [0, 1] }, { duration: FADE, ease: 'linear' });
    }

    busy.current = false;
    delete document.body.dataset.transitioning;
  };

  reveal();
}, [pathname, animate, scope]);
useEffect(() => {
  const onNavigate = (e: Event) => navigate((e as CustomEvent<string>).detail);
  window.addEventListener('app:navigate', onNavigate);
  return () => window.removeEventListener('app:navigate', onNavigate);
});

  return (
    <NavigateContext.Provider value={navigate}>
      <div className="relative w-full h-full overflow-hidden bg-black">
        <div ref={scope} className="w-full h-full" style={{ opacity: 0 }}>
          {children}
        </div>
      </div>
    </NavigateContext.Provider>
  );
}