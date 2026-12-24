'use client';
import { useRef } from 'react';

// Line drawing of a frame; its layers separate as the pointer moves.
const DEPTHS = [0, 6, 12];

export function LensFigure() {
  const layers = useRef<(SVGGElement | null)[]>([]);
  const move = (x: number, y: number) =>
    layers.current.forEach((g, i) => { if (g) g.style.transform = `translate(${x * DEPTHS[i]}px, ${y * DEPTHS[i]}px)`; });

  return (
    <svg className="lens" viewBox="0 0 320 140" aria-hidden
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        move((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
      }}
      onPointerLeave={() => move(0, 0)}>
      {DEPTHS.map((d, i) => (
        <g key={d} ref={(el) => { layers.current[i] = el; }} opacity={0.3 + i * 0.35}>
          <rect x="34" y="38" width="108" height="72" rx="32" />
          <rect x="178" y="38" width="108" height="72" rx="32" />
          <path d="M142 62q18-16 36 0M34 58L12 46M286 58l22-12" />
        </g>
      ))}
    </svg>
  );
}
