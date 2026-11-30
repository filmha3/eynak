'use client';
import Image from 'next/image';
import { useState } from 'react';
import { toFa } from '@/lib/format';

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="gallery-main img-empty" />;
  return (
    <div>
      <div className="gallery-main">
        <Image key={images[i]} src={images[i]} alt={name} fill priority sizes="(max-width: 800px) 100vw, 50vw" />
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((src, idx) => (
            <button key={src} type="button" className={idx === i ? 'thumb on' : 'thumb'} onClick={() => setI(idx)} aria-label={`تصویر ${toFa(idx + 1)}`}>
              <Image src={src} alt="" fill sizes="72px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
