'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaEnvelope, FaInstagram } from 'react-icons/fa';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { requestMerchant, useMerchantRequest } from '@/src/components/merchantStore';
import localFont from 'next/font/local';
import BackButton from '@/src/components/BackButton';
import PaperStack from '@/src/components/PaperStack';

const teletactile = localFont({
  src: '../../app/fonts/Teletactile.ttf',
  display: 'block',
});

const ITEMS = [
  { label: 'Resume', pdf: '/Resume.pdf', ratio: 8.5 / 11 },
  { label: 'Portfolio', pdf: '/Portfolio.pdf', ratio: 16 / 9 },
  { label: 'About Me', pdf: null, ratio: 1 },
];

const TIP = { x: 0, y: -8 }; // fingertip position relative to the cursor, in px
const MAX_TILT = 25; // degrees
const SPRING = { stiffness: 300, damping: 28 };

// Last known pointer position, so the menu knows it as soon as it opens
const pointer = { x: 0, y: 0 };

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function MerchantMenu({ isOpen, onClose }: Props) {
  useEffect(() => {
    const track = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    window.addEventListener('pointermove', track);
    window.addEventListener('pointerdown', track);
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerdown', track);
    };
  }, []);

  return <AnimatePresence>{isOpen && <Menu onClose={onClose} />}</AnimatePresence>;
}

function Menu({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [view, setView] = useState<number | null>(null);
  const [isInside, setIsInside] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);

  // Hand offset from "fingertip at bottom center of the menu"
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tilt = useMotionValue(0);
  const handX = useSpring(x, SPRING);
  const handY = useSpring(y, SPRING);
  const handTilt = useSpring(tilt, SPRING);

  const pointAt = (clientX: number, clientY: number) => {
    const panel = panelRef.current;
    if (!panel?.parentElement) return;
    const rect = panel.getBoundingClientRect();
    const top = panel.parentElement.parentElement!.getBoundingClientRect().top; // final resting top

    const inside =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= top &&
      clientY <= top + panel.offsetHeight;
    setIsInside(inside);
    if (!inside) return;

    const clamp = (value: number, min: number, max: number) =>
      Math.min(Math.max(value, min), max);

    const px = clamp(clientX - rect.left - panel.clientLeft, 0, panel.clientWidth);
    // The hand stops short of the bottom 1/20
    const py = clamp(clientY - top, 0, panel.clientHeight * (19 / 20));

    const dx = px + TIP.x - panel.clientWidth / 2;
    const angle = (-Math.atan2(dx, panel.clientHeight) * 180) / Math.PI;

    x.set(dx);
    y.set(py + TIP.y - panel.clientHeight);
    tilt.set(clamp(angle, -MAX_TILT, MAX_TILT));
  };

  const request = useMerchantRequest();
  const autoRef = useRef(false);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (request === null) return;
    autoRef.current = true; // ignore the real cursor for now
    setView(null);

    const aim = setTimeout(() => {
      const r = buttonRefs.current[request]?.getBoundingClientRect();
      setSelected(request);
      if (r) pointAt(r.left + r.width / 2, r.top + r.height / 2);
    }, 600); // after the menu has slid down

    const open = setTimeout(() => {
      setView(request);
      autoRef.current = false;
      requestMerchant(null);
    }, 1300);

    return () => {
      clearTimeout(aim);
      clearTimeout(open);
      autoRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  // Aim before the first frame, then keep following
  useLayoutEffect(() => {
    pointAt(pointer.x, pointer.y);
    handX.jump(x.get());
    handY.jump(y.get());
    handTilt.jump(tilt.get());

    const follow = (e: PointerEvent) => {
      if (!autoRef.current) pointAt(e.clientX, e.clientY);
    };
    const leave = () => {
      if (!autoRef.current) setIsInside(false);
    };

    window.addEventListener('pointermove', follow);
    document.documentElement.addEventListener('mouseleave', leave);

    return () => {
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (view !== null) setView(null);
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, onClose]);

  const item = view === null ? null : ITEMS[view];
  const showHand = isInside && view === null;

  return (
    <motion.div
      className="absolute inset-0 z-40 pointer-events-auto"
      onClick={onClose}
      exit={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Slides the panel and hand together */}
      <motion.div
        className="absolute top-0 inset-x-4 h-[90%]"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: '-100%' }}
        animate={{ y: 0 }}
        exit={{ y: '-100%' }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      >
        {/* Green menu panel */}
        <div
          ref={panelRef}
          className="absolute inset-0 overflow-hidden bg-[#197B30] border-[16px] border-t-0 border-black"
        >
          {/* Items */}
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-4 p-4">
            {ITEMS.map((entry, i) => {
              const handlers = {
                onMouseEnter: () => setSelected(i),
                onMouseLeave: () => setSelected(null),
                onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
                  setSelected(i);
                  if (!e.currentTarget.matches(':focus-visible')) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  pointAt(r.left + r.width / 2, r.top + r.height / 2);
                },
                onClick: () => setView(i),
              };
              const labelClass = `${teletactile.className} text-2xl ${
                selected === i ? 'text-yellow-200' : 'text-white'
              }`;

              // Resume and Portfolio: paper stack with the label underneath
              if (entry.pdf) {
                return (
                  <button
                    key={entry.label}
                    ref={(el) => { buttonRefs.current[i] = el; }}
                    {...handlers}
                    className="flex flex-col items-center gap-6 pb-2 min-w-0 min-h-0 cursor-pointer"
                  >
                    <PaperStack file={entry.pdf} initialRatio={entry.ratio} selected={selected === i} />
                    <span className={labelClass}>{entry.label}</span>
                  </button>
                );
              }

              // About Me: small portrait on loose papers
              return (
                <button
                  key={entry.label}
                  ref={(el) => { buttonRefs.current[i] = el; }}
                  {...handlers}
                  className="col-span-2 justify-self-center w-[calc(50%-0.5rem)] min-w-0 min-h-0 flex flex-col items-center gap-2 cursor-pointer"
                >
                  <div className="relative flex-1 min-h-0 w-full">
                    {[
                      '-rotate-12 -translate-x-1 translate-y-1 bg-zinc-400',
                      'rotate-[9deg] translate-x-7 -translate-y-1 bg-zinc-300',
                      '-rotate-3 translate-x-3 translate-y-2 bg-zinc-100',
                    ].map((style) => (
                      <div
                        key={style}
                        className={`absolute inset-0 m-auto h-[85%] aspect-[8.5/11] border-2 border-black ${style}`}
                      />
                    ))}
                    <img
                      src="/s_portrait.jpeg"
                      alt="Portrait"
                      draggable={false}
                      className={`absolute inset-0 m-auto h-[58%] aspect-[3/4] object-cover rotate-6 translate-x-3 -translate-y-2 border-4 border-white shadow-lg ${
                        selected === i ? 'ring-4 ring-yellow-200' : ''
                      }`}
                    />
                  </div>
                  <span className={labelClass}>about me</span>
                </button>
              );
            })}
          </div>

          <BackButton onPress={onClose} className="bottom-2 left-2 w-40 h-40" />
        </div>

        {/* Hand: hidden while an item is open or the cursor is outside */}
        <motion.div
          className="absolute top-0 inset-x-4 bottom-4 pointer-events-none"
          initial={false}
          animate={{ y: showHand ? 0 : '-110%' }}
          transition={{ duration: showHand ? 0.2 : 0.4, ease: 'easeInOut' }}
          exit={{ y: '-110%', transition: { duration: 0.2, ease: 'easeIn' } }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ x: handX, y: handY, rotate: handTilt, originX: 0.5, originY: 1 }}
          >
            <img
              src="/s_merchHand.svg"
              alt="thankyousts2"
              draggable={false}
              className="absolute bottom-0 left-1/2 h-[110%] w-auto max-w-none -translate-x-1/2 -scale-y-100"
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Only the PDF window is portaled above the screen effect */}
      {createPortal(
        <>
          {/* PDF window */}
          {item?.pdf && (
            <div
              className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 p-6 pointer-events-auto"
              onClick={(e) => {
                e.stopPropagation();
                setView(null);
              }}
            >
              <div
                role="dialog"
                aria-label={item.label}
                className="flex flex-col w-full h-full overflow-hidden rounded-lg bg-white text-zinc-900 font-sans shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <header className="flex items-center justify-between gap-4 border-b px-5 py-3">
                  <h2 className="text-xl font-semibold">{item.label}</h2>
                  <div className="flex items-center gap-4 text-sm">
                    <a href={item.pdf} target="_blank" rel="noopener noreferrer" className="underline">
                      Open
                    </a>
                    <a href={item.pdf} download className="underline">
                      Download
                    </a>
                    <button onClick={() => setView(null)} aria-label="Close" className="text-2xl cursor-pointer">
                      ×
                    </button>
                  </div>
                </header>
                <iframe src={item.pdf} title={item.label} className="flex-1 w-full" />
              </div>
            </div>
          )}
        </>,
        document.getElementById('screen-modal-root')!
      )}

      {/* About Me window: slides up from below, under the screen effect */}
      <AnimatePresence>
        {item && !item.pdf && (
          <motion.div
            className="absolute inset-0 z-10 p-6 bg-black/60 pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation();
              setView(null);
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              role="dialog"
              aria-label="About Me"
              className="relative flex flex-col w-full h-full overflow-hidden rounded-lg bg-white text-zinc-900 font-sans shadow-xl"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              exit={{ y: '110%' }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <header className="flex items-center justify-between border-b px-5 py-3">
                <h2 className="text-xl font-semibold">About Me</h2>
                <button onClick={() => setView(null)} aria-label="Close" className="text-2xl cursor-pointer">
                  ×
                </button>
              </header>

              {/* Portrait slides up and settles in the top right */}
              <motion.img
                src="/s_portrait.jpeg"
                alt="Portrait"
                draggable={false}
                className="absolute top-20 right-6 w-40 aspect-[3/4] object-cover border-4 border-white shadow-lg"
                initial={{ y: '300%', rotate: -10 }}
                animate={{ y: 0, rotate: 4 }}
                transition={{ delay: 0.25, duration: 0.7, ease: 'easeOut' }}
              />

              <div className="flex-1 overflow-y-auto pl-6 pr-52 py-5 space-y-5 select-text leading-relaxed">
                <section>
                  <h3 className="text-lg font-semibold">Hi, I&apos;m Vincent</h3>
                  <p>I like video games and pirate cartoons. This is my website! I hope you enjoy it! I took a lot of care to try and make something
                    that I thought would be interactive and fun for people to play around with, which sadly isn't too common anymore. Everything nowadays seems to just be iterations on things everyone has seen before, more so now than ever.
                    That's so boring! Life should be interesting! The design for this site is based on a gameboy advance, since I have extremely fond memories for many games released for that device. I've stuffed a lot of secrets and stuff here, so I hope you enjoy!
                  </p>
                </section>
                <section>
                  <h3 className="text-lg font-semibold">What I do</h3>
                  <p>I'm currently a computer science major and a philosophy major, and my goal is to eventually make my own games professionally! I've been making games ever since I was very young, and have experience in programming, composing, and writing for them!
                    I'm largely self taught in everything I know how to do, but I learn fast, and I'm confident in my skills. I'm currently working on releasing my first commercial game, "Shining Right", so please stay tuned for that! 
                  </p>
                </section>
                <section>
                  <h3 className="text-lg font-semibold">Contact</h3>
                  <p>You can find me here!</p>
                  <div className="mt-3 flex flex-col items-start gap-3">
                    <a
                      href="mailto:jiangv1543@gmail.com"
                      className="flex items-center gap-3 hover:underline"
                    >
                      <FaEnvelope className="w-6 h-6 shrink-0" aria-hidden="true" />
                      jiangv1543@gmail.com
                    </a>
                    <a
                      href="https://instagram.com/vinlentjong"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 hover:underline"
                    >
                      <FaInstagram className="w-6 h-6 shrink-0" aria-hidden="true" />
                      @vinlentjong
                    </a>
                  </div>
                </section>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}