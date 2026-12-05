import React, { useEffect, useRef, useState } from 'react';
import styles from './PipelineScrolly.module.css';
import { withKeys } from './Key';
import useGerman from './useGerman';

// The seven pipeline stages as a scrolling story. A top-down line drawing of the
// two tables and the robot stays in view on the left; the stage in the middle of
// the screen lights up on the right and the drawing moves to that stage. Clicking
// a stage selects it too. The drawing is a sketch of the task, not to scale.

// Robot pose per stage in drawing units: centre x, centre y, heading in degrees
// (0 = facing the tables), and arm length from the arm base.
const POSES = {
  1: { x: 128, y: 150, r: 14, arm: 12 },
  2: { x: 110, y: 150, r: 0, arm: 12 },
  3: { x: 110, y: 150, r: 0, arm: 12 },
  4: { x: 110, y: 98, r: 0, arm: 12 },
  5: { x: 110, y: 98, r: 0, arm: 40 },
  6: { x: 320, y: 98, r: 0, arm: 12 },
  7: { x: 320, y: 98, r: 0, arm: 46 },
};

const ARM_BASE = -8;
const AISLE_Y = 150; // the robot backs out to this line before driving to the other table
const DRIVE_SPEED = 110; // drawing units per second
const TURN_SPEED = 130; // degrees per second
const PAUSE_MS = 120;

// A tracked base cannot slide sideways, so every move is planned the way the
// real robot does it: turn on the spot, drive straight (forward or in reverse,
// whichever needs the smaller turn), then turn to the final heading.
function wrap(deg) {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

function planMoves(from, to) {
  const via = [];
  if (Math.abs(from.x - to.x) > 60) {
    if (from.y < AISLE_Y) via.push({ x: from.x, y: AISLE_Y });
    via.push({ x: to.x, y: AISLE_Y });
  }
  via.push({ x: to.x, y: to.y });

  const moves = [];
  let cur = { ...from };
  const turnTo = (r) => {
    const d = wrap(r - cur.r);
    if (Math.abs(d) < 0.5) return;
    moves.push({ type: 'turn', from: cur.r, to: cur.r + d, ms: (Math.abs(d) / TURN_SPEED) * 1000 });
    cur = { ...cur, r: cur.r + d };
  };
  via.forEach((p) => {
    const dx = p.x - cur.x;
    const dy = p.y - cur.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return;
    const bearing = (Math.atan2(dx, -dy) * 180) / Math.PI;
    const reverse = Math.abs(wrap(bearing - cur.r)) > 90;
    turnTo(reverse ? bearing + 180 : bearing);
    moves.push({ type: 'drive', from: { x: cur.x, y: cur.y }, to: { x: p.x, y: p.y }, ms: (dist / DRIVE_SPEED) * 1000 });
    cur = { ...cur, x: p.x, y: p.y };
  });
  turnTo(to.r);
  return moves;
}

function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function poseAt(move, t) {
  const k = ease(t);
  if (move.type === 'turn') return { r: move.from + (move.to - move.from) * k };
  return { x: move.from.x + (move.to.x - move.from.x) * k, y: move.from.y + (move.to.y - move.from.y) * k };
}
const CUBE = 14;

function cls(...names) {
  return names.filter(Boolean).join(' ');
}

function Plan({ stage }) {
  const de = useGerman();
  const pose = POSES[stage];
  const tip = ARM_BASE - pose.arm;
  const robotRef = useRef(null);
  const current = useRef({ x: POSES[1].x, y: POSES[1].y, r: POSES[1].r });

  // Drive the robot to the pose of the active stage, frame by frame, starting
  // from wherever it is now (also halfway through an earlier move).
  useEffect(() => {
    const el = robotRef.current;
    const apply = (p) => el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.r})`);
    const target = POSES[stage];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = { x: target.x, y: target.y, r: target.r };
      apply(current.current);
      return undefined;
    }
    const moves = planMoves(current.current, target);
    let frame = 0;
    let index = 0;
    let start = null;
    const step = (now) => {
      if (index >= moves.length) return;
      if (start === null) start = now;
      const move = moves[index];
      const t = Math.max(0, Math.min(1, (now - start) / move.ms));
      current.current = { ...current.current, ...poseAt(move, t) };
      apply(current.current);
      if (t >= 1) {
        index += 1;
        start = now + PAUSE_MS;
      }
      frame = window.requestAnimationFrame(step);
    };
    apply(current.current);
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [stage]);
  const holding = stage === 5 || stage === 6 || stage === 7;
  const placed = stage === 7;
  return (
    <svg className={styles.plan} viewBox="0 0 420 280" role="img" aria-label={de ? `Skizze von Stufe ${stage}, von oben gesehen` : `Sketch of stage ${stage} seen from above`}>
      {/* Tables, seen from above. A = pick table, B = place table with the tag on its front. */}
      <rect className={styles.table} x="40" y="24" width="140" height="40" rx="3" />
      <rect className={styles.table} x="250" y="24" width="140" height="40" rx="3" />
      <text className={styles.label} x="40" y="16">{de ? 'Aufnahmetisch' : 'pick table'}</text>
      <text className={styles.label} x="250" y="16">{de ? 'Ablagetisch' : 'place table'}</text>
      <line className={cls(styles.edge, stage === 2 && styles.on)} x1="40" y1="64" x2="180" y2="64" />
      <rect className={cls(styles.tag, stage === 6 && styles.tagOn)} x="312" y="62" width="16" height="5" />

      {/* Cube waiting on table A; it vanishes the moment the gripper takes it. */}
      <rect className={cls(styles.cube, holding && styles.hidden)} x={110 - CUBE / 2} y={50 - CUBE / 2} width={CUBE} height={CUBE} />
      {/* Cube already on table B, and the one placed on it in stage 7. */}
      <rect className={styles.cubeFaint} x={320 - CUBE / 2} y={44 - CUBE / 2} width={CUBE} height={CUBE} />
      <rect className={cls(styles.cubeClay, styles.landing, !placed && styles.hidden)} x={320 - CUBE / 2 + 1} y={44 - CUBE / 2 - 1} width={CUBE} height={CUBE} />
      <circle className={cls(styles.hover, placed && styles.hoverOn)} cx="320" cy="44" r="15" />

      {/* Stage 1: the Nav2 route and the station waypoint with its heading. */}
      <path className={cls(styles.route, stage === 1 && styles.drawn)} d="M 300 266 C 250 262 160 230 128 150" pathLength="1" />
      <g className={cls(styles.fade, stage <= 2 && styles.on)}>
        <circle className={styles.waypoint} cx="110" cy="150" r="3" />
        <line className={styles.heading} x1="110" y1="150" x2="110" y2="112" />
      </g>
      {/* Stage 2: laser rays squaring the base to the table edge. */}
      <g className={cls(styles.fade, stage === 2 && styles.on)}>
        <line className={styles.ray} x1="110" y1="122" x2="62" y2="64" />
        <line className={styles.ray} x1="110" y1="122" x2="110" y2="64" />
        <line className={styles.ray} x1="110" y1="122" x2="158" y2="64" />
      </g>
      {/* Stage 3: the cube found twice, far then near. */}
      <g className={cls(styles.fade, stage === 3 && styles.on)}>
        <circle className={cls(styles.lock, stage === 3 && styles.lockFar)} cx="110" cy="50" r="16" />
        <circle className={cls(styles.lock, stage === 3 && styles.lockNear)} cx="110" cy="50" r="10" />
        <line className={styles.ray} x1="96" y1="50" x2="124" y2="50" />
        <line className={styles.ray} x1="110" y1="36" x2="110" y2="64" />
      </g>
      {/* Stage 6: the drive from table A to table B. */}
      <path className={cls(styles.route, stage === 6 && styles.drawn)} d="M 110 98 L 110 150 L 320 150 L 320 98" pathLength="1" />

      {/* The robot. Drawn around its centre, facing up; the group moves and turns. */}
      <g ref={robotRef} className={styles.robot} transform={`translate(${POSES[1].x} ${POSES[1].y}) rotate(${POSES[1].r})`}>
        <polygon className={cls(styles.cone, (stage === 3 || stage === 6) && styles.on)} points="-6,-28 -34,-102 34,-102 6,-28" />
        <path className={cls(styles.guard, stage === 4 && styles.on)} d="M -22 -33 Q 0 -41 22 -33" />
        <rect className={styles.track} x="-24" y="-26" width="5" height="52" rx="2" />
        <rect className={styles.track} x="19" y="-26" width="5" height="52" rx="2" />
        <rect className={styles.body} x="-18" y="-28" width="36" height="56" rx="4" />
        <circle className={styles.body} cx="0" cy={ARM_BASE} r="4" />
        <g className={styles.arm} style={{ transform: `translateY(${ARM_BASE}px) scaleY(${pose.arm})` }}>
          <line className={styles.armLine} x1="0" y1="0" x2="0" y2="-1" />
        </g>
        <g className={styles.tip} style={{ transform: `translateY(${tip}px)` }}>
          <rect
            className={cls(styles.cubeClay, styles.held, (!holding || placed) && styles.hidden)}
            x={-CUBE / 2}
            y={-CUBE / 2}
            width={CUBE}
            height={CUBE}
          />
          <line className={styles.finger} x1="-9" y1="-5" x2="-9" y2="5" />
          <line className={styles.finger} x1="9" y1="-5" x2="9" y2="5" />
        </g>
      </g>
    </svg>
  );
}

export default function PipelineScrolly({ stages }) {
  const [active, setActive] = useState(1);
  const itemRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.stage));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    itemRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = stages.find((s) => Number(s.n) === active);
  return (
    <div className={styles.wrap}>
      <figure className={styles.figure}>
        <Plan stage={active} />
        <figcaption className={styles.caption} aria-live="polite">
          <span className={styles.count}>
            {String(active).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}
          </span>
          {current.title}
        </figcaption>
      </figure>
      <ol className={styles.list}>
        {stages.map((s, i) => (
          <li
            key={s.n}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            data-stage={s.n}
            className={cls(styles.item, Number(s.n) === active && styles.itemActive)}
          >
            <button type="button" className={styles.itemHead} onClick={() => setActive(Number(s.n))}>
              <span className={styles.num}>{s.n}</span>
              <span className={styles.title}>{s.title}</span>
            </button>
            <p className={styles.body}>{withKeys(s.body)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
