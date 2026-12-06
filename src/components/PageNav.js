import React, { useEffect, useRef, useState } from 'react';
import styles from './PageNav.module.css';

// A row of section links that sticks under the navbar on the long project
// pages. The link of the section being read is marked, so a visitor always
// sees where they are and can jump straight to what they came for.
export default function PageNav({ items, label }) {
  const [current, setCurrent] = useState(null);
  const rowRef = useRef(null);
  const ids = items.map((item) => item.id).join(' ');

  useEffect(() => {
    let pending = false;
    const update = () => {
      pending = false;
      const line = window.innerHeight * 0.35;
      let found = null;
      const list = ids.split(' ');
      list.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && list.length) found = list[list.length - 1];
      setCurrent(found);
    };
    const schedule = () => {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    // One more check when a jump or fling stops, so the mark never lags behind.
    window.addEventListener('scrollend', schedule);
    window.addEventListener('resize', schedule);
    // Lazy images and opened details move the sections without a scroll event.
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('scrollend', schedule);
      window.removeEventListener('resize', schedule);
      resize.disconnect();
    };
  }, [ids]);

  // Keep the marked link visible when the row scrolls sideways on phones.
  useEffect(() => {
    const row = rowRef.current;
    if (!row || !current) return;
    const link = row.querySelector(`a[href="#${current}"]`);
    if (!link) return;
    const left = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [current]);

  return (
    <nav className={`page-nav ${styles.nav}`} aria-label={label}>
      <div ref={rowRef} className={styles.row}>
        {items.map(({ id, text }) => (
          <a
            key={id}
            href={`#${id}`}
            className={id === current ? `${styles.link} ${styles.current}` : styles.link}
            aria-current={id === current ? 'location' : undefined}
          >
            {text}
          </a>
        ))}
      </div>
    </nav>
  );
}
