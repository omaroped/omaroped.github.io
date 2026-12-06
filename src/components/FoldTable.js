import React, { useState } from 'react';
import styles from './FoldTable.module.css';

// A table whose last column (the long explanations) stays folded until the
// visitor asks for it, so the short columns can be read at a glance.
// head: column titles; rows: arrays of cells; show/hide: button labels.
export default function FoldTable({ head, rows, show, hide }) {
  const [open, setOpen] = useState(false);
  const cols = open ? head.length : head.length - 1;
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {head.slice(0, cols).map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.slice(0, cols).map((cell, i) => (
                <td key={i} className={i === 0 ? styles.first : i === 1 ? styles.second : styles.rest}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '−' : '+'}</span> {open ? hide : show}
      </button>
    </div>
  );
}
