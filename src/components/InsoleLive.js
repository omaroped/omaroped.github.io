import React, { useEffect, useRef, useState } from 'react';
import styles from './InsoleLive.module.css';
import useGerman from './useGerman';

// A live-looking view of the NanoSen app: the 2D pressure heatmap and the 3D
// mesh, driven by a simulated walking step (heel first, then midfoot, ball and
// toe). The forces are made up for the animation; the method is the app's own
// (v1.6, documents/internship_nanosen/app): the same 5 sensor positions and
// insole outline, a Gaussian spread with sigma 0.10 for the heatmap, a Gaussian
// bump with radius 0.10 for the mesh, and a turbo-style colour scale.

// Sensor positions from config/sensor_positions.json (x right, y from heel to toe).
export const SENSORS = [
  [0.499, 0.204],
  [0.534, 0.359],
  [0.549, 0.566],
  [0.462, 0.682],
  [0.492, 0.829],
];

// Insole outline traced from assets/images/insole.png, heel at y = 0.
export const OUTLINE = [
  [0.548, 0.01], [0.616, 0.035], [0.64, 0.061], [0.651, 0.086], [0.656, 0.111], [0.659, 0.137],
  [0.661, 0.162], [0.661, 0.188], [0.661, 0.213], [0.661, 0.238], [0.661, 0.264], [0.661, 0.289],
  [0.661, 0.314], [0.661, 0.34], [0.663, 0.365], [0.665, 0.391], [0.669, 0.416], [0.674, 0.441],
  [0.679, 0.467], [0.684, 0.492], [0.688, 0.518], [0.69, 0.543], [0.692, 0.568], [0.693, 0.594],
  [0.694, 0.619], [0.693, 0.645], [0.691, 0.67], [0.689, 0.695], [0.686, 0.721], [0.681, 0.746],
  [0.675, 0.771], [0.668, 0.797], [0.66, 0.822], [0.649, 0.848], [0.637, 0.873], [0.621, 0.898],
  [0.602, 0.924], [0.576, 0.949], [0.54, 0.975], [0.474, 0.995], [0.435, 0.995], [0.381, 0.975],
  [0.357, 0.949], [0.344, 0.924], [0.335, 0.898], [0.329, 0.873], [0.326, 0.848], [0.324, 0.822],
  [0.324, 0.797], [0.324, 0.771], [0.326, 0.746], [0.329, 0.721], [0.334, 0.695], [0.341, 0.67],
  [0.349, 0.645], [0.356, 0.619], [0.365, 0.594], [0.374, 0.568], [0.382, 0.543], [0.39, 0.518],
  [0.396, 0.492], [0.401, 0.467], [0.405, 0.441], [0.407, 0.416], [0.409, 0.391], [0.41, 0.365],
  [0.41, 0.34], [0.41, 0.314], [0.408, 0.289], [0.407, 0.264], [0.405, 0.238], [0.404, 0.213],
  [0.403, 0.188], [0.404, 0.162], [0.405, 0.137], [0.409, 0.111], [0.416, 0.086], [0.427, 0.061],
  [0.448, 0.035], [0.499, 0.01],
];

const SIGMA = 0.1;
const RADIUS = 0.1;
export const MAX_FORCE = 100;
const STEP_MS = 2600;
export const X0 = 0.32;
export const X1 = 0.7;

// Load on each sensor over one step: [time of peak as part of the step, peak, width].
const GAIT = [
  [0.12, 88, 0.09],
  [0.27, 52, 0.1],
  [0.42, 64, 0.1],
  [0.55, 84, 0.09],
  [0.68, 72, 0.07],
];

// Turbo-style colour stops, dark blue (no load) to dark red (full load).
const STOPS = [
  [48, 18, 59], [65, 69, 171], [70, 117, 237], [57, 162, 252], [27, 207, 212], [36, 236, 166],
  [97, 252, 108], [164, 252, 59], [209, 232, 52], [243, 198, 58], [254, 155, 45], [243, 99, 21],
  [217, 56, 6], [177, 25, 1], [122, 4, 3],
];

export function colour(v) {
  const t = Math.max(0, Math.min(1, v)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(t));
  const f = t - i;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

export function inside(x, y) {
  let hit = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i, i += 1) {
    const [xi, yi] = OUTLINE[i];
    const [xj, yj] = OUTLINE[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export function forcesAt(phase) {
  return GAIT.map(([peak, amp, width]) => {
    const d = Math.min(Math.abs(phase - peak), 1 - Math.abs(phase - peak));
    return amp * Math.exp(-((d / width) ** 2));
  });
}

// Heatmap grid: per pixel inside the insole, the Gaussian weight of each sensor,
// worked out once so each frame is one weighted sum, as in the app.
const HM_W = 64;
const HM_H = Math.round((HM_W / (X1 - X0)) * 1.0);

function buildHeatmap() {
  const cells = [];
  for (let r = 0; r < HM_H; r += 1) {
    for (let c = 0; c < HM_W; c += 1) {
      const x = X0 + ((c + 0.5) / HM_W) * (X1 - X0);
      const y = 1 - (r + 0.5) / HM_H;
      if (inside(x, y)) {
        const w = SENSORS.map(([sx, sy]) => Math.exp(-((x - sx) ** 2 + (y - sy) ** 2) / (2 * SIGMA * SIGMA)));
        cells.push({ i: (r * HM_W + c) * 4, w });
      }
    }
  }
  return cells;
}

// Mesh: a regular grid clipped to the insole, split into triangles.
const MESH_STEP = 0.022;

export function buildMesh() {
  const cols = Math.ceil((X1 - X0) / MESH_STEP) + 1;
  const rows = Math.ceil(1 / MESH_STEP) + 1;
  const idx = [];
  const pts = [];
  for (let r = 0; r < rows; r += 1) {
    idx.push([]);
    for (let c = 0; c < cols; c += 1) {
      const x = X0 + c * MESH_STEP;
      const y = r * MESH_STEP;
      if (inside(x, y)) {
        idx[r].push(pts.length);
        const infl = SENSORS.map(([sx, sy]) => Math.exp(-((Math.hypot(x - sx, y - sy) / RADIUS) ** 2)));
        pts.push({ x, y, infl });
      } else idx[r].push(-1);
    }
  }
  const tris = [];
  for (let r = 0; r < rows - 1; r += 1) {
    for (let c = 0; c < cols - 1; c += 1) {
      const a = idx[r][c];
      const b = idx[r][c + 1];
      const d = idx[r + 1][c];
      const e = idx[r + 1][c + 1];
      const flip = (r + c) % 2 === 0;
      const t1 = flip ? [a, b, e] : [a, b, d];
      const t2 = flip ? [a, e, d] : [b, e, d];
      [t1, t2].forEach((t) => {
        if (t.every((k) => k >= 0)) tris.push(t);
      });
    }
  }
  return { pts, tris };
}

export function sizeCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function drawHeatmap(canvas, buffer, cells, forces) {
  const { ctx, width, height } = sizeCanvas(canvas);
  const img = buffer.ctx.createImageData(HM_W, HM_H);
  cells.forEach(({ i, w }) => {
    let z = 0;
    for (let s = 0; s < w.length; s += 1) z += w[s] * forces[s];
    const [r, g, b] = colour(z / MAX_FORCE);
    img.data[i] = r;
    img.data[i + 1] = g;
    img.data[i + 2] = b;
    img.data[i + 3] = 235;
  });
  buffer.ctx.putImageData(img, 0, 0);

  ctx.clearRect(0, 0, width, height);
  const scale = Math.min((width - 24) / (X1 - X0), (height - 24) / 1.0);
  const w = (X1 - X0) * scale;
  const h = scale;
  const ox = (width - w) / 2;
  const oy = (height - h) / 2;
  const px = (x) => ox + ((x - X0) / (X1 - X0)) * w;
  const py = (y) => oy + (1 - y) * h;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  ctx.beginPath();
  OUTLINE.forEach(([x, y], k) => (k ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(buffer.canvas, ox, oy, w, h);
  ctx.restore();

  ctx.beginPath();
  OUTLINE.forEach(([x, y], k) => (k ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
  ctx.closePath();
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Centre of pressure, as the app's COP marker.
  const total = forces.reduce((a, b) => a + b, 0);
  if (total > 8) {
    const cx = SENSORS.reduce((a, [x], k) => a + x * forces[k], 0) / total;
    const cy = SENSORS.reduce((a, [, y], k) => a + y * forces[k], 0) / total;
    ctx.beginPath();
    ctx.arc(px(cx), py(cy), 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  SENSORS.forEach(([x, y], k) => {
    ctx.beginPath();
    ctx.arc(px(x), py(y), 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#111';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 3;
    ctx.fillText(`S${k + 1}`, px(x) + 11, py(y) + 3);
    ctx.shadowBlur = 0;
  });
}

function drawMesh(canvas, mesh, forces, azimuthDeg) {
  const { ctx, width, height } = sizeCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (30 * Math.PI) / 180;
  const scale = Math.min(width * 0.88, height * 1.6);
  const cx = width / 2;
  const cy = height * 0.6;
  const lift = 0.0017;

  // Insole centred on (0.505, 0.5); rotate about the vertical axis, then tilt.
  const project = (x, y, z) => {
    const X = x - 0.505;
    const Y = y - 0.5;
    const xr = X * Math.cos(az) - Y * Math.sin(az);
    const yr = X * Math.sin(az) + Y * Math.cos(az);
    return {
      sx: cx + xr * scale,
      sy: cy - (yr * Math.sin(el) + z * Math.cos(el)) * scale,
      depth: yr * Math.cos(el) - z * Math.sin(el),
    };
  };

  // Floor plane with a light grid, like the app's 3D axes.
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.07)';
  ctx.lineWidth = 1;
  for (let k = -3; k <= 3; k += 1) {
    const g = k * 0.18;
    const a = project(0.505 + g, -0.05, 0);
    const b = project(0.505 + g, 1.05, 0);
    const c = project(0.505 - 0.55, 0.5 + g * 1.6, 0);
    const d = project(0.505 + 0.55, 0.5 + g * 1.6, 0);
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.moveTo(c.sx, c.sy);
    ctx.lineTo(d.sx, d.sy);
    ctx.stroke();
  }

  const proj = mesh.pts.map((p) => {
    let z = 0;
    for (let s = 0; s < forces.length; s += 1) z += p.infl[s] * forces[s];
    return { ...project(p.x, p.y, z * lift), v: z / MAX_FORCE };
  });
  const order = mesh.tris
    .map((t) => ({ t, d: proj[t[0]].depth + proj[t[1]].depth + proj[t[2]].depth }))
    .sort((a, b) => b.d - a.d);

  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.5;
  order.forEach(({ t }) => {
    const [a, b, c] = t.map((k) => proj[k]);
    const [r, g, bl] = colour((a.v + b.v + c.v) / 3 + 0.02);
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.lineTo(c.sx, c.sy);
    ctx.closePath();
    ctx.fillStyle = `rgb(${r | 0}, ${g | 0}, ${bl | 0})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(10, 10, 20, 0.35)';
    ctx.stroke();
  });

  // On narrow screens the labels would overlap; the 2D view still names the sensors.
  if (width < 260) return;
  ctx.font = '500 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(236, 233, 226, 0.7)';
  SENSORS.forEach(([x, y], k) => {
    const p = project(x, y, 0.1);
    ctx.fillText(`S${k + 1}`, p.sx, p.sy);
  });
}

// [start of the phase within the step, English name, German name]
const PHASES = [
  [0.0, 'Heel strike', 'Fersenaufsatz'],
  [0.22, 'Midfoot', 'Mittelfuß'],
  [0.48, 'Ball of the foot', 'Fußballen'],
  [0.63, 'Toe-off', 'Abstoßen'],
  [0.78, 'Swing', 'Schwungphase'],
];

function phaseIndex(phase) {
  let index = 0;
  PHASES.forEach(([start], i) => {
    if (phase >= start) index = i;
  });
  return index;
}

export default function InsoleLive() {
  const de = useGerman();
  const heatRef = useRef(null);
  const meshRef = useRef(null);
  const wrapRef = useRef(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const cells = buildHeatmap();
    const mesh = buildMesh();
    const off = document.createElement('canvas');
    off.width = HM_W;
    off.height = HM_H;
    const buffer = { canvas: off, ctx: off.getContext('2d') };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let frame = 0;
    let running = false;
    let start = null;
    let lastPhase = 0;
    const render = (t) => {
      // The canvases are gone once the page is left; a late frame has nothing to draw.
      if (!heatRef.current || !meshRef.current) return;
      const p = (t % STEP_MS) / STEP_MS;
      const forces = forcesAt(p);
      drawHeatmap(heatRef.current, buffer, cells, forces);
      drawMesh(meshRef.current, mesh, forces, 38 + Math.sin((t / 9000) * Math.PI * 2) * 14);
      const index = phaseIndex(p);
      if (index !== lastPhase) {
        lastPhase = index;
        setPhase(index);
      }
    };
    const loop = (now) => {
      if (start === null) start = now;
      render(now - start);
      if (running) frame = window.requestAnimationFrame(loop);
    };

    if (still) {
      render(STEP_MS * 0.5);
      const redraw = () => render(STEP_MS * 0.5);
      window.addEventListener('resize', redraw);
      return () => window.removeEventListener('resize', redraw);
    }

    // Only animate while the view is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        frame = window.requestAnimationFrame(loop);
      } else if (!entry.isIntersecting && running) {
        running = false;
        window.cancelAnimationFrame(frame);
      }
    });
    observer.observe(wrapRef.current);
    render(0);
    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <figure ref={wrapRef} className={styles.wrap}>
      <div className={styles.bar}>
        <span className={styles.dot} />
        <span className={styles.title}>{de ? 'Live-Ansicht' : 'Live view'}</span>
        <span className={styles.phase} aria-live="off">
          {PHASES[phase][de ? 2 : 1]}
        </span>
      </div>
      <div className={styles.views}>
        <div className={styles.view}>
          <canvas ref={heatRef} className={styles.heat} role="img" aria-label={de ? '2D-Druck-Heatmap der Sohle während eines Schritts' : '2D pressure heatmap of the insole during one step'} />
          <span className={styles.viewLabel}>{de ? '2D-Heatmap' : '2D heatmap'}</span>
        </div>
        <div className={styles.view}>
          <canvas ref={meshRef} className={styles.mesh} role="img" aria-label={de ? '3D-Mesh der Sohle, angehoben, wo die Last liegt' : '3D mesh of the insole, raised where the load is'} />
          <span className={styles.viewLabel}>{de ? '3D-Mesh' : '3D mesh'}</span>
        </div>
        <div className={styles.scale} aria-hidden="true">
          <span>{de ? 'hoch' : 'high'}</span>
          <i className={styles.ramp} />
          <span>{de ? 'niedrig' : 'low'}</span>
        </div>
      </div>
      <figcaption className={styles.caption}>
        {de
          ? 'Animation eines simulierten Schritts, gezeichnet so, wie die App Live-Daten zeichnet: gleiche Sensoranordnung, gleiche Gauß-Verteilung und gleiches Mesh. Keine aufgezeichneten Daten.'
          : 'Animation of one simulated step, drawn the way the app draws live data: same sensor layout, Gaussian spread and mesh. Not recorded data.'}
      </figcaption>
    </figure>
  );
}
