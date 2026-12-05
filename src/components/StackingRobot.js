import React, { useEffect, useRef } from 'react';
import styles from './StackingRobot.module.css';
import useGerman from './useGerman';

// Side-view line drawing of the thesis task, played the way the real robot
// does it: dock at the pick table, find the cube with the camera, reach over it
// with a top-down grasp, close the gripper, lift, fold the arm, turn on the
// spot, drive to the place table, find the tag, hover over the stack, lower,
// release, fold, turn and drive back. Three cubes, then the scene resets.
// The arm is a two-link arm solved with inverse kinematics every frame, so
// the gripper moves in straight lines like a Cartesian move. A sketch, not to scale.

const GROUND = 180;
const TABLE_TOP = 130;
const CUBE = 16;
const TABLE_A = [14, 120];
const TABLE_B = [580, 686];
const PICK_X = [108, 84, 60]; // nearest cube first
const STACK_X = 606;

// Robot geometry in its own frame: x forward, origin under the body centre.
const HALF = 35;
const SHOULDER = { x: 8, y: 136 };
const L1 = 56;
const L2 = 52;
const WRIST_TO_CUBE = 12; // from the wrist down to the centre of a held cube
const FOLD = { x: 22, y: 114 }; // held-cube centre with the arm folded
const CAMERA = { x: 30, y: 136 };
const HOVER = 26;

const DOCK_A = TABLE_A[1] + 4 + HALF; // body centre when docked, facing left
const DOCK_B = TABLE_B[0] - 4 - HALF; // facing right

const STAGES = {
  find: ['find the cube', 'Würfel finden'],
  grasp: ['grasp', 'greifen'],
  carry: ['carry', 'transportieren'],
  tag: ['dock on the tag', 'am Tag andocken'],
  place: ['place', 'ablegen'],
  back: ['drive back', 'zurückfahren'],
  reset: ['next run', 'nächster Lauf'],
};

// The whole loop as keyframes. Numbers are eased between frames; the rest
// (which cube is held, counts, stage) switches at the start of a segment.
function buildScript() {
  const keys = [];
  let t = 0;
  let cur = {
    cx: DOCK_A,
    flip: -1,
    ax: FOLD.x,
    ay: FOLD.y,
    grip: 1,
    scan: 0,
    scanTo: [0, 0],
    reset: 0,
    carry: -1,
    picked: 0,
    placed: 0,
    stage: 'find',
    cube: 0,
  };
  keys.push({ t, ...cur });
  const seg = (ms, change) => {
    cur = { ...cur, ...change };
    t += ms;
    keys.push({ t, ...cur });
  };
  // World x to the robot's own x, for the pose it is parked in.
  const local = (x) => (x - cur.cx) * cur.flip;

  for (let i = 0; i < 3; i += 1) {
    const cx = PICK_X[i];
    const cy = TABLE_TOP - CUBE / 2;
    seg(700, { stage: 'find', cube: i, scan: 1, scanTo: [cx, cy] });
    seg(300, { scan: 0 });
    seg(750, { stage: 'grasp', ax: local(cx), ay: cy - HOVER });
    seg(450, { ay: cy });
    seg(320, { grip: 0, carry: i, picked: i + 1 });
    seg(420, { ay: cy - HOVER });
    seg(650, { stage: 'carry', ax: FOLD.x, ay: FOLD.y });
    seg(520, { flip: 1 });
    seg(1700, { cx: DOCK_B });

    const sy = TABLE_TOP - CUBE / 2 - CUBE * i;
    seg(600, { stage: 'tag', scan: 1, scanTo: [TABLE_B[0], TABLE_TOP + 14] });
    seg(250, { scan: 0 });
    seg(750, { stage: 'place', ax: local(STACK_X), ay: sy - HOVER });
    seg(300, {});
    seg(450, { ay: sy });
    seg(320, { grip: 1, carry: -1, placed: i + 1 });
    seg(400, { ay: sy - HOVER });
    seg(600, { ax: FOLD.x, ay: FOLD.y });
    seg(520, { stage: 'back', flip: -1 });
    seg(1700, { cx: DOCK_A });
  }
  seg(700, { stage: 'reset' });
  seg(900, { reset: 1 });
  seg(1, { reset: 0, picked: 0, placed: 0, stage: 'find', cube: 0 });
  return keys;
}

const SCRIPT = buildScript();
const LOOP_MS = SCRIPT[SCRIPT.length - 1].t;
const NUMERIC = ['cx', 'flip', 'ax', 'ay', 'grip', 'scan', 'reset'];

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function stateAt(ms) {
  const time = ms % LOOP_MS;
  let j = 0;
  while (j < SCRIPT.length - 2 && SCRIPT[j + 1].t <= time) j += 1;
  const a = SCRIPT[j];
  const b = SCRIPT[j + 1];
  const k = ease(Math.min(1, (time - a.t) / Math.max(1, b.t - a.t)));
  const s = { ...b };
  NUMERIC.forEach((key) => {
    s[key] = a[key] + (b[key] - a[key]) * k;
  });
  // Scan rays point where the segment that turns them on says.
  s.scanTo = b.scan > a.scan ? b.scanTo : a.scanTo;
  return s;
}

// Two-link arm, elbow up, reaching the wrist above the held-cube centre.
function solveArm(ax, ay) {
  const wx = ax - SHOULDER.x;
  const wy = ay - WRIST_TO_CUBE - SHOULDER.y;
  const d = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, Math.hypot(wx, wy)));
  const aim = Math.atan2(wy, wx);
  const bend = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const s = aim - bend;
  return {
    ex: SHOULDER.x + L1 * Math.cos(s),
    ey: SHOULDER.y + L1 * Math.sin(s),
    wx: SHOULDER.x + d * Math.cos(aim),
    wy: SHOULDER.y + d * Math.sin(aim),
  };
}

const WHEELS = [-24, -8, 8, 24];
const TICKS = Array.from({ length: 49 }, (_, i) => 14 + i * 14);
// The still frame for reduced motion: the second cube hovering over the stack.
const STILL_MS = (() => {
  const k = SCRIPT.findIndex((key) => key.stage === 'place' && key.cube === 1);
  return SCRIPT[k + 1].t;
})();

function Table({ x0, x1 }) {
  return (
    <g>
      <line className={styles.table} x1={x0} y1={TABLE_TOP} x2={x1} y2={TABLE_TOP} />
      <line className={styles.leg} x1={x0 + 8} y1={TABLE_TOP} x2={x0 + 8} y2={GROUND} />
      <line className={styles.leg} x1={x1 - 8} y1={TABLE_TOP} x2={x1 - 8} y2={GROUND} />
    </g>
  );
}

export default function StackingRobot() {
  const de = useGerman();
  const svgRef = useRef(null);
  const robotRef = useRef(null);
  const link1Ref = useRef(null);
  const link2Ref = useRef(null);
  const elbowRef = useRef(null);
  const wristRef = useRef(null);
  const fingersRef = useRef(null);
  const heldRef = useRef(null);
  const treadRef = useRef(null);
  const wheelRefs = useRef([]);
  const rayRef = useRef(null);
  const pickRefs = useRef([]);
  const stackRefs = useRef([]);
  const stageRef = useRef(null);

  useEffect(() => {
    let lastLabel = '';
    const apply = (s) => {
      robotRef.current.setAttribute('transform', `translate(${s.cx.toFixed(2)} 0) scale(${s.flip.toFixed(3)} 1)`);

      const arm = solveArm(s.ax, s.ay);
      link1Ref.current.setAttribute('x2', arm.ex.toFixed(2));
      link1Ref.current.setAttribute('y2', arm.ey.toFixed(2));
      link2Ref.current.setAttribute('x1', arm.ex.toFixed(2));
      link2Ref.current.setAttribute('y1', arm.ey.toFixed(2));
      link2Ref.current.setAttribute('x2', arm.wx.toFixed(2));
      link2Ref.current.setAttribute('y2', arm.wy.toFixed(2));
      elbowRef.current.setAttribute('cx', arm.ex.toFixed(2));
      elbowRef.current.setAttribute('cy', arm.ey.toFixed(2));
      wristRef.current.setAttribute('cx', arm.wx.toFixed(2));
      wristRef.current.setAttribute('cy', arm.wy.toFixed(2));
      // Fingers: 12 apart when open, closed on the 16-unit cube.
      const half = CUBE / 2 + 1 + s.grip * 5;
      fingersRef.current.setAttribute(
        'd',
        `M ${(arm.wx - half).toFixed(2)} ${(arm.wy + WRIST_TO_CUBE + 3).toFixed(2)} V ${arm.wy.toFixed(2)} H ${(arm.wx + half).toFixed(2)} V ${(arm.wy + WRIST_TO_CUBE + 3).toFixed(2)}`,
      );
      heldRef.current.style.visibility = s.carry >= 0 ? 'visible' : 'hidden';
      heldRef.current.setAttribute('x', (arm.wx - CUBE / 2).toFixed(2));
      heldRef.current.setAttribute('y', (arm.wy + WRIST_TO_CUBE - CUBE / 2).toFixed(2));

      // Tracks roll with the distance driven.
      treadRef.current.style.strokeDashoffset = (s.cx * s.flip).toFixed(2);
      const spin = ((s.cx * s.flip) / 5) * (180 / Math.PI);
      wheelRefs.current.forEach((el) => el.setAttribute('transform', `rotate(${spin.toFixed(1)})`));

      // Camera ray, drawn in world space from the camera on the robot's front.
      const camX = s.cx + CAMERA.x * s.flip;
      rayRef.current.setAttribute('x1', camX.toFixed(2));
      rayRef.current.setAttribute('x2', s.scanTo[0].toFixed(2));
      rayRef.current.setAttribute('y2', s.scanTo[1].toFixed(2));
      rayRef.current.style.opacity = s.scan.toFixed(3);

      const fadeIn = s.reset;
      pickRefs.current.forEach((el, i) => {
        el.style.opacity = i < s.picked ? fadeIn.toFixed(3) : '1';
      });
      stackRefs.current.forEach((el, i) => {
        el.style.opacity = i < s.placed ? (1 - s.reset).toFixed(3) : '0';
      });

      const label = `${String(s.cube + 1).padStart(2, '0')} / 03 · ${STAGES[s.stage][de ? 1 : 0]}`;
      if (label !== lastLabel) {
        lastLabel = label;
        stageRef.current.textContent = label;
      }
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(stateAt(STILL_MS));
      return undefined;
    }

    let frame = 0;
    let shown = 0;
    let last = null;
    const loop = (now) => {
      if (last !== null) shown += now - last;
      last = now;
      apply(stateAt(shown));
      frame = requestAnimationFrame(loop);
    };
    apply(stateAt(0));
    // Only animate while the drawing is on screen; resume where it stopped.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !frame) {
        last = null;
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
  }, [de]);

  return (
    <svg
      ref={svgRef}
      className={styles.scene}
      viewBox="0 44 700 162"
      role="img"
      aria-label={
        de
          ? 'Strichzeichnung: der Roboter greift drei Würfel nacheinander vom Aufnahmetisch, fährt sie zum Ablagetisch und stapelt sie'
          : 'Line drawing of the robot picking three cubes one at a time from the pick table, driving them to the place table and stacking them'
      }
    >
      <text ref={stageRef} className={styles.stage} x="350" y="58" textAnchor="middle" />

      <line className={styles.floor} x1="14" y1={GROUND} x2="686" y2={GROUND} />
      {TICKS.map((x) => (
        <line key={x} className={styles.tick} x1={x} y1={GROUND} x2={x} y2={GROUND + ((x - 14) % 70 === 0 ? 8 : 4)} />
      ))}

      <Table x0={TABLE_A[0]} x1={TABLE_A[1]} />
      <Table x0={TABLE_B[0]} x1={TABLE_B[1]} />
      {/* The AprilTag on the front of the place table. */}
      <rect className={styles.tag} x={TABLE_B[0] + 2} y={TABLE_TOP + 8} width="10" height="12" />

      {PICK_X.map((x, i) => (
        <rect
          key={x}
          ref={(el) => {
            pickRefs.current[i] = el;
          }}
          className={styles.cube}
          x={x - CUBE / 2}
          y={TABLE_TOP - CUBE}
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
          x={STACK_X - CUBE / 2}
          y={TABLE_TOP - CUBE * (i + 1)}
          width={CUBE}
          height={CUBE}
          rx="1.5"
          style={{ opacity: 0 }}
        />
      ))}

      <line ref={rayRef} className={styles.ray} x1="0" y1={CAMERA.y} x2="0" y2="0" style={{ opacity: 0 }} />

      <g ref={robotRef} transform={`translate(${DOCK_A} 0) scale(-1 1)`}>
        {/* Tracked base: outline, moving tread and road wheels. */}
        <rect className={styles.ink} x={-HALF} y="162" width={HALF * 2} height="18" rx="9" />
        <rect ref={treadRef} className={styles.tread} x={-HALF + 3} y="165" width={HALF * 2 - 6} height="12" rx="6" />
        {WHEELS.map((x, i) => (
          <g key={x} transform={`translate(${x} 171)`}>
            <g
              ref={(el) => {
                wheelRefs.current[i] = el;
              }}
            >
              <circle className={styles.thin} r="4.5" />
              <line className={styles.thin} x1="-4.5" y1="0" x2="4.5" y2="0" />
            </g>
          </g>
        ))}
        {/* Body with the laser scanner on top and the depth camera at the front. */}
        <rect className={styles.ink} x="-30" y="142" width="60" height="20" rx="3" />
        <rect className={styles.thin} x="-16" y="137" width="12" height="5" rx="1" />
        <rect className={styles.ink} x="24" y="131" width="8" height="10" rx="1.5" />
        <circle className={styles.lens} cx={CAMERA.x} cy={CAMERA.y} r="1.6" />

        {/* Arm: shoulder, two links, wrist and a two-finger gripper. */}
        <rect className={styles.ink} x={SHOULDER.x - 5} y={SHOULDER.y} width="10" height="6" rx="1" />
        <line ref={link1Ref} className={styles.link} x1={SHOULDER.x} y1={SHOULDER.y} x2={SHOULDER.x} y2={SHOULDER.y} />
        <line ref={link2Ref} className={styles.link} x1={SHOULDER.x} y1={SHOULDER.y} x2={SHOULDER.x} y2={SHOULDER.y} />
        <circle className={styles.joint} cx={SHOULDER.x} cy={SHOULDER.y} r="2.6" />
        <circle ref={elbowRef} className={styles.joint} cx={SHOULDER.x} cy={SHOULDER.y} r="2.6" />
        <circle ref={wristRef} className={styles.joint} cx={SHOULDER.x} cy={SHOULDER.y} r="2" />
        <rect
          ref={heldRef}
          className={styles.cubeClay}
          x="0"
          y="0"
          width={CUBE}
          height={CUBE}
          rx="1.5"
          style={{ visibility: 'hidden' }}
        />
        <path ref={fingersRef} className={styles.ink} d="M 0 0" />
      </g>

      <text className={styles.label} x={(TABLE_A[0] + TABLE_A[1]) / 2} y="200" textAnchor="middle">
        {de ? 'Aufnahmetisch' : 'pick table'}
      </text>
      <text className={styles.label} x={(TABLE_B[0] + TABLE_B[1]) / 2} y="200" textAnchor="middle">
        {de ? 'Ablagetisch' : 'place table'}
      </text>
    </svg>
  );
}
