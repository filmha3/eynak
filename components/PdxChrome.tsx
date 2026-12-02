'use client';
import { useEffect } from 'react';

/** Product page only: hides the overlay header while scrolling down, shows it again on scroll up. */
export function PdxChrome() {
  useEffect(() => {
    const el = document.documentElement;
    let last = window.scrollY, tick = false;
    const on = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > last + 6 && y > 120) el.classList.add('pdx-hdr-hide');
        else if (y < last - 6 || y <= 120) el.classList.remove('pdx-hdr-hide');
        last = y; tick = false;
      });
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); el.classList.remove('pdx-hdr-hide'); };
  }, []);
  return null;
}
