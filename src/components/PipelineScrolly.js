import React, { useEffect, useRef, useState } from 'react';
import styles from './PipelineScrolly.module.css';

// The seven pipeline stages as a scrolling story. A top-down line drawing of the
// two tables and the robot stays in view on the left; the stage in the middle of
// the screen lights up on the right and the drawing moves to that stage. Clicking
// a stage selects it too. The drawing is a sketch of the task, not to scale.

// Robot pose per stage in drawing units: centre x, centre y, heading in degrees
// (0 = facing the tables), and arm length from the arm base.
const POSES = {
  1: { x: 118, y: 150, r: 14, arm: 12 },
  2: { x: 110, y: 150, r: 0, arm: 12 },
  3: { x: 110, y: 150, r: 0, arm: 12 },
  4: { x: 110, y: 98, r: 0, arm: 12 },
  5: { x: 110, y: 98, r: 0, arm: 40 },
  6: { x: 320, y: 98, r: 0, arm: 12 },
  7: { x: 320, y: 98, r: 0, arm: 46 },
};

const ARM_BASE = -8;
const CUBE = 14;

function cls(...names) {
  return names.filter(Boolean).join(' ');
}

function Plan({ stage }) {
  const pose = POSES[stage];
  const tip = ARM_BASE - pose.arm;
  const holding = stage === 5 || stage === 6 || stage === 7;
  const placed = stage === 7;
  return (
    <svg className={styles.plan} viewBox="0 0 420 280" role="img" aria-label={`Sketch of stage ${stage} seen from above`}>
      {/* Tables, seen from above. A = pick table, B = place table with the tag on its front. */}
      <rect className={styles.table} x="40" y="24" width="140" height="40" rx="3" />
      <rect className={styles.table} x="250" y="24" width="140" height="40" rx="3" />
      <text className={styles.label} x="40" y="16">pick table</text>
      <text className={styles.label} x="250" y="16">place table</text>
      <line className={cls(styles.edge, stage === 2 && styles.on)} x1="40" y1="64" x2="180" y2="64" />
      <rect className={cls(styles.tag, stage === 6 && styles.tagOn)} x="312" y="62" width="16" height="5" />

      {/* Cube waiting on table A; it vanishes the moment the gripper takes it. */}
      <rect className={cls(styles.cube, holding && styles.hidden)} x={110 - CUBE / 2} y={50 - CUBE / 2} width={CUBE} height={CUBE} />
      {/* Cube already on table B, and the one placed on it in stage 7. */}
      <rect className={styles.cubeFaint} x={320 - CUBE / 2} y={44 - CUBE / 2} width={CUBE} height={CUBE} />
      <rect className={cls(styles.cubeClay, styles.landing, !placed && styles.hidden)} x={320 - CUBE / 2 + 1} y={44 - CUBE / 2 - 1} width={CUBE} height={CUBE} />
      <circle className={cls(styles.hover, placed && styles.hoverOn)} cx="320" cy="44" r="15" />

      {/* Stage 1: the Nav2 route and the station waypoint with its heading. */}
      <path className={cls(styles.route, stage === 1 && styles.drawn)} d="M 300 266 C 250 262 160 230 118 150" pathLength="1" />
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
      <path className={cls(styles.route, stage === 6 && styles.drawn)} d="M 110 98 C 130 210 300 210 320 98" pathLength="1" />

      {/* The robot. Drawn around its centre, facing up; the group moves and turns. */}
      <g className={styles.robot} style={{ transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.r}deg)` }}>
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
            <p className={styles.body}>{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
