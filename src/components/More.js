import React from 'react';
import useGerman from './useGerman';
import styles from './More.module.css';

// Extra detail a visitor can open when they want it. The card above it stays
// short enough to scan; <details> works without JavaScript and with a keyboard.
export default function More({ children }) {
  const de = useGerman();
  return (
    <details className={styles.more}>
      <summary className={styles.summary}>
        <span className={styles.closed}>{de ? 'Mehr Details' : 'More details'}</span>
        <span className={styles.opened}>{de ? 'Weniger' : 'Less'}</span>
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
