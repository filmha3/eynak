'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { toFa } from '@/lib/format';

function useSwipe(onSwipe: (dir: 1 | -1) => void) {
  const x0 = useRef<number | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => { x0.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (x0.current === null) return;
      const dx = e.changedTouches[0].clientX - x0.current;
      x0.current = null;
      if (Math.abs(dx) > 45) onSwipe(dx < 0 ? 1 : -1);
    },
  };
}

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = (k: number) => n && setI(((k % n) + n) % n);
  const heroSwipe = useSwipe((d) => n > 1 && go(i + d));
  const boxSwipe = useSwipe((d) => n > 1 && go(i + d));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <>
      <div className="pdx-hero" {...heroSwipe} onClick={() => n > 0 && setOpen(true)} role="button" aria-label="نمایش تمام‌صفحه عکس">
        {n === 0 ? <div className="pdx-slide on img-empty" /> : images.map((src, k) => (
          <div key={src} className={k === i ? 'pdx-slide on' : 'pdx-slide'} aria-hidden={k !== i}>
            <Image src={src} alt={k === i ? name : ''} fill priority={k === 0} sizes="(max-width: 900px) 100vw, 60vw" />
          </div>
        ))}
        {n > 1 && (
          <div className="pdx-thumbs" role="tablist" onClick={(e) => e.stopPropagation()}>
            {images.map((src, k) => (
              <button key={src} type="button" role="tab" aria-selected={k === i} className={k === i ? 'pdx-thumb on' : 'pdx-thumb'} onClick={() => setI(k)} aria-label={`تصویر ${toFa(k + 1)}`}>
                <Image src={src} alt="" fill sizes="52px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {open && (
        <div className="lb" role="dialog" aria-modal="true" aria-label="نمایش عکس" {...boxSwipe} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <button type="button" className="lb-x" aria-label="بستن" onClick={() => setOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <div className="lb-stage" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
            <Image key={images[i]} src={images[i]} alt={name} width={1400} height={1400} sizes="100vw" className="lb-img" priority />
          </div>
          {n > 1 && (
            <div className="lb-dots" aria-hidden>
              {images.map((src, k) => <span key={src} className={k === i ? 'on' : undefined} />)}
            </div>
          )}
        </div>
      )}
    </>
  );
}
