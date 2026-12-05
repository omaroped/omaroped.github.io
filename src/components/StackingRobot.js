import React, { useEffect, useRef } from 'react';
import styles from './StackingRobot.module.css';
import useGerman from './useGerman';

// Line drawing of the thesis task: the robot carries three cubes, one per
// trip, from the pick table on the left to a stack on the right, then waits
// and starts over. Drawn in a 700 x 96 viewBox window; the ruler ticks along the
// floor and the clay trace stand for the measuring the thesis was about.

const X0 = 125;
const X1 = 590;
const TRIP_MS = 4200;
const PAUSE_MS = 2000;
const CUBE = 20;
const GROUND = 170;
const PICK_X = [20, 44, 68];
const STACK_X = 630;
const REST = { x: X0, carrying: false, picked: 3, placed: 3, trace: X0 };

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function stateAt(ms) {
  const cycle = ms % (3 * TRIP_MS + PAUSE_MS);
  if (cycle >= 3 * TRIP_MS) return REST;
  const trip = Math.floor(cycle / TRIP_MS);
  const t = (cycle - trip * TRIP_MS) / TRIP_MS;
  if (t < 0.45) {
    const x = X0 + (X1 - X0) * ease(t / 0.45);
    return { x, carrying: true, picked: trip + 1, placed: trip, trace: x };
  }
  if (t < 0.55) {
    const holding = t < 0.5;
    return { x: X1, carrying: holding, picked: trip + 1, placed: holding ? trip : trip + 1, trace: X1 };
  }
  const x = X1 - (X1 - X0) * ease((t - 0.55) / 0.45);
  return { x, carrying: false, picked: trip + 1, placed: trip + 1, trace: x };
}

const TICKS = Array.from({ length: 49 }, (_, i) => 14 + i * 14);

export default function StackingRobot() {
  const de = useGerman();
  const svgRef = useRef(null);
  const robotRef = useRef(null);
  const carryRef = useRef(null);
  const traceRef = useRef(null);
  const pickRefs = useRef([]);
  const stackRefs = useRef([]);

  useEffect(() => {
    const show = (el, on) => {
      el.style.visibility = on ? 'visible' : 'hidden';
    };
    const apply = (s) => {
      robotRef.current.setAttribute('transform', `translate(${s.x.toFixed(1)} 0)`);
      show(carryRef.current, s.carrying);
      traceRef.current.setAttribute('x2', s.trace.toFixed(1));
      pickRefs.current.forEach((el, i) => show(el, i < 3 - s.picked));
      stackRefs.current.forEach((el, i) => show(el, i < s.placed));
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(REST);
      return undefined;
    }

    const start = performance.now();
    let frame = 0;
    const loop = (now) => {
      apply(stateAt(now - start));
      frame = requestAnimationFrame(loop);
    };
    // Only animate while the drawing is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !frame) {
        frame = requestAnimationFrame(loop);
      } else if (!entry.isIntersecting && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(svgRef.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className={styles.scene}
      viewBox="0 106 700 96"
      role="img"
      aria-label={
        de
          ? 'Strichzeichnung: der Roboter trägt drei Würfel nacheinander vom Aufnahmetisch zu einem Stapel'
          : 'Line drawing of the robot carrying three cubes, one at a time, from the pick table to a stack'
      }
    >
      <line className={styles.floor} x1="14" y1={GROUND} x2="686" y2={GROUND} />
      {TICKS.map((x) => (
        <line key={x} className={styles.tick} x1={x} y1={GROUND} x2={x} y2={GROUND + ((x - 14) % 70 === 0 ? 10 : 5)} />
      ))}
      <line ref={traceRef} className={styles.trace} x1={X0} y1="188" x2={X0} y2="188" />

      {PICK_X.map((x, i) => (
        <rect
          key={x}
          ref={(el) => {
            pickRefs.current[i] = el;
          }}
          className={styles.cube}
          x={x}
          y={GROUND - CUBE}
          width={CUBE}
          height={CUBE}
          rx="1.5"
        />
      ))}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          ref={(el) => {
            stackRefs.current[i] = el;
          }}
          className={styles.cubeClay}
          x={STACK_X}
          y={GROUND - CUBE * (i + 1)}
          width={CUBE}
          height={CUBE}
          rx="1.5"
          style={{ visibility: 'hidden' }}
        />
      ))}

      <g ref={robotRef} transform={`translate(${X0} 0)`}>
        <rect className={styles.ink} x="-24" y="146" width="48" height="14" rx="3" />
        <circle className={styles.ink} cx="-13" cy="165" r="5" />
        <circle className={styles.ink} cx="13" cy="165" r="5" />
        <polyline className={styles.ink} points="12,146 12,124 26,116 34,120" />
        <rect
          ref={carryRef}
          className={styles.cubeClay}
          x="-10"
          y="126"
          width={CUBE}
          height={CUBE}
          rx="1.5"
          style={{ visibility: 'hidden' }}
        />
      </g>

      <text className={styles.label} x="54" y="198" textAnchor="middle">
        pick
      </text>
      <text className={styles.label} x="640" y="198" textAnchor="middle">
        stack
      </text>
    </svg>
  );
}
