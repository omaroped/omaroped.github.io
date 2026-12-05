import React, { useEffect, useRef, useState } from 'react';
import styles from './StackChart.module.css';
import useGerman from './useGerman';

// Where each stacked cube came to rest on the cube below it, in the 20 Gazebo runs
// with the true pose from the simulator. One point per cube: cube 2 on cube 1 and
// cube 3 on cube 2, so 40 points. Seen from above, in the robot's frame at the
// dock (x forward, y to the robot's left), in mm.
// Source: Thesisorg/data/batch_final_gt20/measurements.csv, checkpoint "settled",
// quantity "cube - cube below (frozen dock frame)". The distance was taken from
// the unrounded x and y. Nothing here is estimated.
// [run, cube, x, y, distance]
const POINTS = [
  [1, 2, -0.7, 7.7, 7.7],
  [1, 3, -0.9, -7.6, 7.7],
  [2, 2, 0.6, -1.1, 1.3],
  [2, 3, -0.6, -1.2, 1.3],
  [3, 2, -5.3, -1.2, 5.4],
  [3, 3, 3.8, 0.0, 3.8],
  [4, 2, 2.1, -6.4, 6.7],
  [4, 3, -3.7, 3.3, 4.9],
  [5, 2, 0.9, -6.1, 6.2],
  [5, 3, -2.4, 0.7, 2.5],
  [6, 2, -0.7, -0.8, 1.1],
  [6, 3, 0.3, 0.5, 0.6],
  [7, 2, -3.2, 3.0, 4.3],
  [7, 3, 1.4, -1.3, 1.9],
  [8, 2, 0.0, 0.3, 0.3],
  [8, 3, -1.8, -1.9, 2.6],
  [9, 2, -3.1, 4.0, 5.1],
  [9, 3, -1.8, -3.2, 3.7],
  [10, 2, 1.5, -7.2, 7.4],
  [10, 3, -2.4, 2.8, 3.7],
  [11, 2, 0.3, -0.3, 0.4],
  [11, 3, 0.1, -2.0, 2.0],
  [12, 2, -1.1, 7.9, 8.0],
  [12, 3, 1.2, -8.4, 8.5],
  [13, 2, -3.8, 4.8, 6.1],
  [13, 3, 0.8, -4.5, 4.5],
  [14, 2, -3.4, 1.6, 3.8],
  [14, 3, -0.9, -2.2, 2.4],
  [15, 2, -3.1, 2.1, 3.8],
  [15, 3, 2.0, -0.7, 2.1],
  [16, 2, -0.8, 0.9, 1.2],
  [16, 3, -1.3, 0.2, 1.3],
  [17, 2, -1.0, -1.6, 1.9],
  [17, 3, -2.8, 0.7, 2.9],
  [18, 2, -1.7, -0.3, 1.8],
  [18, 3, 0.1, -2.9, 2.9],
  [19, 2, -0.3, -1.7, 1.8],
  [19, 3, 7.4, 1.9, 7.7],
  [20, 2, -2.4, 2.5, 3.4],
  [20, 3, 2.2, -3.8, 4.4],
];

const SIZE = 320;
const MID = SIZE / 2;
const RANGE_MM = 15;
const K = (MID - 20) / RANGE_MM;
const HALF_CUBE_MM = 24.7 / 2;

// Robot's left is drawn on the left, forward is drawn up.
const sx = (y) => MID - y * K;
const sy = (x) => MID - x * K;

const WORST = POINTS.reduce((a, b) => (b[4] > a[4] ? b : a));
const sorted = POINTS.map((p) => p[4]).sort((a, b) => a - b);
const MEDIAN = (sorted[19] + sorted[20]) / 2;
const UNDER_5 = sorted.filter((d) => d < 5).length;

function direction(x, y, de) {
  const ax = Math.abs(x).toFixed(1);
  const ay = Math.abs(y).toFixed(1);
  if (de) {
    return `${ax.replace('.', ',')} mm ${x >= 0 ? 'nach vorn' : 'nach hinten'}, ${ay.replace('.', ',')} mm nach ${y >= 0 ? 'links' : 'rechts'}`;
  }
  return `${ax} mm ${x >= 0 ? 'forward' : 'back'}, ${ay} mm to the ${y >= 0 ? 'left' : 'right'}`;
}

// Numbers with one decimal, with a decimal comma in German.
function mm(v, de) {
  const t = v.toFixed(1);
  return de ? t.replace('.', ',') : t;
}

export default function StackChart() {
  const de = useGerman();
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const [selected, setSelected] = useState(WORST);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const [run, cube, x, y, dist] = selected;
  return (
    <div className={styles.wrap}>
      <svg
        ref={ref}
        className={`${styles.chart} ${shown ? styles.shown : ''}`}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-label={de ? 'Draufsicht: wo jeder gestapelte Würfel auf dem darunterliegenden zur Ruhe kam, 40 Würfel aus 20 Simulationsläufen' : 'Top view of where each stacked cube came to rest on the cube below it, 40 cubes from 20 simulation runs'}
        onMouseLeave={() => setSelected(WORST)}
      >
        <rect
          className={styles.cubeBelow}
          x={MID - HALF_CUBE_MM * K}
          y={MID - HALF_CUBE_MM * K}
          width={HALF_CUBE_MM * 2 * K}
          height={HALF_CUBE_MM * 2 * K}
        />
        <circle className={styles.ring} cx={MID} cy={MID} r={5 * K} />
        <circle className={styles.ring} cx={MID} cy={MID} r={10 * K} />
        <line className={styles.axis} x1={MID} y1="14" x2={MID} y2={SIZE - 14} />
        <line className={styles.axis} x1="14" y1={MID} x2={SIZE - 14} y2={MID} />
        <text className={styles.label} x={MID + 6} y="22">{de ? 'vorn' : 'forward'}</text>
        <text className={styles.label} x="16" y={MID - 6}>{de ? 'links' : 'left'}</text>
        <text className={styles.label} x={MID + 5 * K + 3} y={MID - 4}>5 mm</text>
        <text className={styles.label} x={MID + 10 * K + 3} y={MID - 4}>10 mm</text>
        <text className={styles.label} x={MID - HALF_CUBE_MM * K + 4} y={MID + HALF_CUBE_MM * K - 6}>
          {de ? 'Würfel darunter, 24,7 mm' : 'cube below, 24.7 mm'}
        </text>

        <line className={styles.leader} x1={MID} y1={MID} x2={sx(y)} y2={sy(x)} />
        {POINTS.map((p, i) => {
          const isSel = p === selected;
          const sameRun = p[0] === run && !isSel;
          const cls = [
            styles.point,
            p[1] === 2 ? styles.cube2 : styles.cube3,
            isSel && styles.selected,
            sameRun && styles.partner,
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <g
              key={`${p[0]}-${p[1]}`}
              className={cls}
              style={{ animationDelay: `${i * 25}ms` }}
              tabIndex={0}
              role="button"
              aria-label={de ? `Lauf ${p[0]}, Würfel ${p[1]}: ${mm(p[4], de)} mm neben dem Würfel darunter` : `Run ${p[0]}, cube ${p[1]}: ${p[4].toFixed(1)} mm off the cube below`}
              onMouseEnter={() => setSelected(p)}
              onFocus={() => setSelected(p)}
              onClick={() => setSelected(p)}
            >
              <circle className={styles.hit} cx={sx(p[3])} cy={sy(p[2])} r="9" />
              <circle className={styles.dot} cx={sx(p[3])} cy={sy(p[2])} r={isSel ? 6 : 4} />
            </g>
          );
        })}
      </svg>

      <div className={styles.panel}>
        <div className={styles.readout} aria-live="polite">
          <div className={styles.kicker}>
            {de ? 'Lauf' : 'Run'} {String(run).padStart(2, '0')} · {de ? 'Würfel' : 'cube'} {cube} {de ? 'auf Würfel' : 'on cube'} {cube - 1}
            {selected === WORST && <span className={styles.badge}>{de ? 'schlechtester von 40' : 'worst of 40'}</span>}
          </div>
          <div className={styles.big}>{mm(dist, de)} mm</div>
          <div className={styles.dir}>{direction(x, y, de)}</div>
        </div>
        <ul className={styles.facts}>
          <li>
            <span className={styles.factNum}>{mm(MEDIAN, de)} mm</span> {de ? 'Median-Versatz' : 'median offset'}
          </li>
          <li>
            <span className={styles.factNum}>{UNDER_5} {de ? 'von' : 'of'} 40</span> {de ? 'Würfeln innerhalb von 5 mm' : 'cubes within 5 mm'}
          </li>
          <li>
            <span className={styles.factNum}>{mm(WORST[4], de)} mm</span>{' '}
            {de ? 'schlechtester; seine Mitte lag trotzdem noch über dem Würfel darunter' : 'worst; its centre still sat over the cube below'}
          </li>
        </ul>
        <div className={styles.legend}>
          <span>
            <i className={`${styles.swatch} ${styles.sw2}`} /> {de ? 'Würfel 2 auf Würfel 1' : 'cube 2 on cube 1'}
          </span>
          <span>
            <i className={`${styles.swatch} ${styles.sw3}`} /> {de ? 'Würfel 3 auf Würfel 2' : 'cube 3 on cube 2'}
          </span>
        </div>
        <p className={styles.note}>
          {de
            ? 'Punkt antippen oder mit der Maus darüberfahren. Gazebo, 20 Läufe, wahre Pose aus dem Simulator, gemessen, sobald jeder Würfel zur Ruhe gekommen war. Von oben gesehen, von hinter dem Roboter.'
            : 'Hover or tap a point. Gazebo, 20 runs, true pose from the simulator, measured once each cube had settled. Seen from above, from behind the robot.'}
        </p>
      </div>
    </div>
  );
}
