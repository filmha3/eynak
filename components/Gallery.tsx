'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { toFa } from '@/lib/format';

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const x0 = useRef<number | null>(null);
  const moved = useRef(false);
  const n = images.length;
  const go = (k: number) => n && setI(((k % n) + n) % n);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', key); };
  }, [open]);

  const touch = {
    onTouchStart: (e: React.TouchEvent) => { x0.current = e.touches[0].clientX; moved.current = false; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (x0.current === null || n < 2) return;
      const dx = e.changedTouches[0].clientX - x0.current;
      x0.current = null;
      if (Math.abs(dx) > 45) { moved.current = true; go(i + (dx < 0 ? 1 : -1)); }
    },
  };
  const dots = n > 1 && (
    <div className="pdy-dots" role="tablist" onClick={(e) => e.stopPropagation()}>
      {images.map((src, k) => (
        <button key={src} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`تصویر ${toFa(k + 1)} از ${toFa(n)}`} />
      ))}
    </div>
  );

  return (
    <>
      <div className="pdy-hero" {...touch} onClick={() => { if (!moved.current && n) setOpen(true); }} role="button" aria-label="مشاهده تصویر بزرگ">
        {n === 0 ? <div className="pdy-slide on img-empty" /> : images.map((src, k) => (
          <div key={src} className={k === i ? 'pdy-slide on' : 'pdy-slide'} aria-hidden={k !== i}>
            <Image src={src} alt={k === i ? name : ''} fill priority={k === 0} sizes="(max-width: 640px) 100vw, 640px" />
          </div>
        ))}
        {dots}
      </div>
      {open && (
        <div className="pdy-lb" {...touch} onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={name}>
          <button type="button" className="pdy-lb-x" aria-label="بستن" onClick={() => setOpen(false)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <div className="pdy-lb-img"><Image key={images[i]} src={images[i]} alt={name} fill sizes="100vw" quality={90} /></div>
          {dots}
        </div>
      )}
    </>
  );
}
