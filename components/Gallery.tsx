'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toFa } from '@/lib/format';

export function Gallery({ images, name, brand }: { images: string[]; name: string; brand: string }) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const x0 = useRef<number | null>(null);
  const n = images.length;
  const go = (k: number) => n && setI(((k % n) + n) % n);

  return (
    <div
      className="pdx-hero"
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (x0.current === null || n < 2) return;
        const dx = e.changedTouches[0].clientX - x0.current;
        x0.current = null;
        if (Math.abs(dx) > 45) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {n === 0 ? <div className="pdx-slide on img-empty" /> : images.map((src, k) => (
        <div key={src} className={k === i ? 'pdx-slide on' : 'pdx-slide'} aria-hidden={k !== i}>
          <Image src={src} alt={k === i ? name : ''} fill priority={k === 0} sizes="(max-width: 900px) 100vw, 60vw" />
        </div>
      ))}
      <div className="pdx-scrim" />
      <button type="button" className="pdx-back" aria-label="بازگشت" onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
      </button>
      <div className="pdx-brand" dir="ltr">{brand}</div>
      <div className="pdx-cat" dir="ltr">SUNGLASSES</div>
      {n > 1 && (
        <div className="pdx-thumbs" role="tablist">
          {images.map((src, k) => (
            <button key={src} type="button" role="tab" aria-selected={k === i} className={k === i ? 'pdx-thumb on' : 'pdx-thumb'} onClick={() => setI(k)} aria-label={`تصویر ${toFa(k + 1)}`}>
              <Image src={src} alt="" fill sizes="52px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
