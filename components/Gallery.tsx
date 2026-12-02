'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { toFa } from '@/lib/format';

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const x0 = useRef<number | null>(null);
  const n = images.length;
  const go = (k: number) => n && setI(((k % n) + n) % n);
  return (
    <div
      className="pdy-hero"
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (x0.current === null || n < 2) return;
        const dx = e.changedTouches[0].clientX - x0.current;
        x0.current = null;
        if (Math.abs(dx) > 45) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {n === 0 ? <div className="pdy-slide on img-empty" /> : images.map((src, k) => (
        <div key={src} className={k === i ? 'pdy-slide on' : 'pdy-slide'} aria-hidden={k !== i}>
          <Image src={src} alt={k === i ? name : ''} fill priority={k === 0} sizes="(max-width: 640px) 100vw, 640px" />
        </div>
      ))}
      {n > 1 && (
        <div className="pdy-dots" role="tablist">
          {images.map((src, k) => (
            <button key={src} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`تصویر ${toFa(k + 1)} از ${toFa(n)}`} />
          ))}
        </div>
      )}
    </div>
  );
}
