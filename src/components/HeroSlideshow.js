import React, { useEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './HeroSlideshow.module.css';
import useGerman from './useGerman';

// Photos that cross-fade on their own next to a page title. A thin line under
// the frame fills while each photo is shown; clicking a line jumps to that
// photo. Rotation stops while the frame is off screen, and visitors who ask
// for reduced motion get the first photo only, with no zoom.

function Slide({ slide, active, first }) {
  const url = useBaseUrl(slide.src);
  return (
    <img
      src={url}
      alt={slide.alt}
      loading={first ? 'eager' : 'lazy'}
      aria-hidden={!active}
      className={active ? `${styles.photo} ${styles.active}` : styles.photo}
      style={slide.position ? { objectPosition: slide.position } : undefined}
    />
  );
}

export default function HeroSlideshow({ slides, ratio = '4 / 5', maxWidth = '100%', interval = 5000 }) {
  const de = useGerman();
  const frameRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), interval);
    return () => clearTimeout(timer);
  }, [running, index, interval, slides.length]);

  const current = slides[index];
  return (
    <figure className={styles.slideshow} style={{ maxWidth }}>
      <div ref={frameRef} className={styles.frame} style={{ aspectRatio: ratio }}>
        {slides.map((slide, i) => (
          <Slide key={slide.src} slide={slide} active={i === index} first={i === 0} />
        ))}
      </div>
      <div className={styles.progress}>
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            className={styles.segment}
            aria-label={`${de ? 'Foto' : 'Show photo'} ${i + 1}: ${slide.caption}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          >
            {i === index && (
              <span
                key={index}
                className={running ? `${styles.fill} ${styles.filling}` : styles.fill}
                style={{ animationDuration: `${interval}ms` }}
              />
            )}
          </button>
        ))}
      </div>
      <figcaption className={styles.caption} aria-live="polite">
        <span className={styles.count}>
          {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
        {current.caption}
      </figcaption>
    </figure>
  );
}
