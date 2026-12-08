'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const INTERVAL = 6500;

/**
 * Homepage hero. One component for every template: the `data-hero`
 * treatment on the theme root (carousel, editorial, fullbleed, split) decides
 * the layout. Autoplay pauses on hover, on focus and for reduced motion.
 */
export default function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const rootRef = useRef(null);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), INTERVAL);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;
  const go = (next) => setIndex((next + count) % count);

  return (
    <section className="sf-hero" aria-roledescription="carousel" aria-label="Featured" ref={rootRef}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!rootRef.current?.contains(event.relatedTarget)) setPaused(false); }}>
      <div className="sf-hero-track">
        {slides.map((slide, position) => {
          const active = position === index;
          return (
            <div key={position} className={`sf-hero-slide${active ? ' is-active' : ''}${slide.image ? '' : ' is-text'}`}
              role="group" aria-roledescription="slide" aria-label={`${position + 1} of ${count}`} aria-hidden={!active} inert={!active}>
              {slide.image && (
                <div className="sf-hero-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slide.image} alt="" loading={position === 0 ? 'eager' : 'lazy'} fetchPriority={position === 0 ? 'high' : undefined} decoding="async" />
                </div>
              )}
              <div className="sf-hero-copy">
                <div className="sf-hero-copy-inner">
                  {slide.eyebrow && <p className="sf-hero-eyebrow">{slide.eyebrow}</p>}
                  {slide.title && (position === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>)}
                  {slide.subtitle && <p className="sf-hero-text">{slide.subtitle}</p>}
                  {slide.cta_label && slide.cta_href && <Link className="sf-btn sf-btn-primary" href={slide.cta_href}>{slide.cta_label}</Link>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {count > 1 && (
        <div className="sf-hero-controls">
          <button type="button" className="sf-hero-arrow" onClick={() => go(index - 1)} aria-label="Previous slide"><ChevronLeft aria-hidden="true" /></button>
          <div className="sf-hero-dots">
            {slides.map((slide, position) => (
              <button key={position} type="button" aria-label={`Show slide ${position + 1}`} aria-current={position === index ? 'true' : undefined} onClick={() => go(position)} />
            ))}
          </div>
          <button type="button" className="sf-hero-arrow" onClick={() => go(index + 1)} aria-label="Next slide"><ChevronRight aria-hidden="true" /></button>
        </div>
      )}
    </section>
  );
}
