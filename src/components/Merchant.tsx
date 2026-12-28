'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import MerchantMenu from '@/src/components/MerchantMenu';
import { requestMerchant, useMerchantRequest } from '@/src/components/merchantStore';

// Position and size of the merchant
const PLACEMENT = 'bottom-20 left-100 w-96 h-96';
// Where the eyes sit within the box (0 to 1)
const EYE_CENTER = { x: 0.5, y: 0.35 };
// Default horizontal position of the eyes, in pixels (negative = left)
const EYE_OFFSET_X = 3;
// How far the eyes can move from default, in pixels
const MAX_X = 11;
const MAX_Y = 7;

export default function Merchant() {
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const eyesRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLImageElement | null>(null);

  const request = useMerchantRequest();

  useEffect(() => {
    if (request === null || isOpen) return;
    const wait = setInterval(() => {
      if (document.body.dataset.transitioning) return;
      clearInterval(wait);
      setIsOpen(true);
    }, 100);
    return () => clearInterval(wait);
  }, [request, isOpen]);

  // True if the point is on a visible pixel of the body
  const isPointOpaque = (clientX: number, clientY: number) => {
    const img = bodyRef.current;
    const box = boxRef.current;
    if (!img || !box) return false;

    const rect = box.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = rect.width;
    canvas.height = rect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Match object-contain
    const scale = Math.min(rect.width / img.width, rect.height / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (rect.width - w) / 2, (rect.height - h) / 2, w, h);

    return ctx.getImageData(clientX - rect.left, clientY - rect.top, 1, 1).data[3] > 20;
  };

  // Eye tracking, hover and Escape key
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => (bodyRef.current = img);
    img.src = '/s_merch.svg';

    const onMove = (e: PointerEvent) => {
      const box = boxRef.current;
      const eyes = eyesRef.current;
      if (!box || !eyes) return;

      const hovered =
        box.contains(e.target as Node) && isPointOpaque(e.clientX, e.clientY);
      setIsHovered(hovered);

      if (hovered) {
        eyes.style.transform = `translate(${EYE_OFFSET_X}px, 0px)`;
        return;
      }

      const rect = box.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width * EYE_CENTER.x);
      const dy = e.clientY - (rect.top + rect.height * EYE_CENTER.y);
      const distance = Math.hypot(dx, dy) || 1;
      const strength = Math.min(distance / 150, 1);
      const x = (dx / distance) * MAX_X * strength;
      const y = (dy / distance) * MAX_Y * strength;
      eyes.style.transform = `translate(${EYE_OFFSET_X + x}px, ${y}px)`;
    };


    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  // Blinking
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      timer = setTimeout(() => {
        setIsBlinking(true);
        timer = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150); // how long the eyes stay closed
      }, 2000 + Math.random() * 4000); // every 2 to 6 seconds
    };

    scheduleBlink();
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <div
        ref={boxRef}
        onClick={(e) => {
          if (isPointOpaque(e.clientX, e.clientY)) setIsOpen(true);
        }}
        className={`absolute ${PLACEMENT} z-30 pointer-events-auto ${
          isHovered ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        <Image
          src="/s_merch.svg"
          alt="Merchant"
          fill
          priority
          className="object-contain pointer-events-none"
        />
        <div
          ref={eyesRef}
          className="absolute inset-0 pointer-events-none"
          style={{ transform: `translate(${EYE_OFFSET_X}px, 0px)` }}
        >
          {/* Both stay loaded, so swapping doesn't flicker */}
          <Image
            src="/s_merchEyes.svg"
            alt=""
            fill
            priority
            className={`object-contain ${isHovered || isBlinking ? 'opacity-0' : ''}`}
          />
          <Image
            src="/s_merchEyesSelected.svg"
            alt=""
            fill
            priority
            className={`object-contain ${isHovered ? '' : 'opacity-0'}`}
          />
        </div>
      </div>

      <MerchantMenu
        isOpen={isOpen}
        onClose={() => {
          requestMerchant(null);
          setIsOpen(false);
        }}
      />
    </>
  );
}