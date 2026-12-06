import React, { useEffect, useRef, useState } from 'react';
import styles from './AppTour.module.css';
import useGerman from './useGerman';
import { SENSORS, OUTLINE, MAX_FORCE, X0, X1, colour, inside, forcesAt, buildMesh, sizeCanvas } from './InsoleLive';

// A guided tour of the NanoSen desktop app (v1.6), one tab after another, in
// the app's own tab order: Setup, Calibration, Monitoring, Visualization (2D
// heatmap and 3D mesh). Tab names, display modes, camera views and controls
// are taken from documents/internship_nanosen/app (src/ui/main_window.py and
// src/ui/tabs). Everything is drawn in the browser; the forces and the
// calibration points are simulated, not recorded data. No company code.

const STEP_DURATION = 9000;
const GAIT_MS = 2600;

const HEAT_MODES = [
  ['Smooth (Gaussian)', 'Glatt (Gauß)'],
  ['Regions (Voronoi)', 'Regionen (Voronoi)'],
  ['Mesh (IDW)', 'Mesh (IDW)'],
  ['Contour lines', 'Konturlinien'],
  ['Points', 'Punkte'],
];

// [English, German, elevation, azimuth]; the angles are the app's presets
// (mesh_tab.py: Top 90/0, Side 0/0, Corner 30/45). Custom turns freely.
const VIEWS = [
  ['Top', 'Oben', 90, 0],
  ['Side', 'Seite', 0, 0],
  ['Corner', 'Ecke', 30, 45],
  ['Custom', 'Frei', 35, null],
];

const MONITOR_MODES = [
  ['All sensors', 'Alle Sensoren'],
  ['Per-sensor view', 'Einzelansicht'],
];

const STEPS = [
  {
    tab: 0,
    en: 'Setup: connect and place the sensors',
    de: 'Setup: verbinden und Sensoren platzieren',
    lines: [
      ['Connect over USB serial or Wi-Fi (UDP), 9600 to 230400 baud', 'Verbindung über USB (seriell) oder WLAN (UDP), 9600 bis 230400 Baud'],
      ['Sampling rate from 1 to 100 Hz', 'Abtastrate von 1 bis 100 Hz'],
      ['Add or remove sensors to match the hardware', 'Sensoren hinzufügen oder entfernen, passend zur Hardware'],
      ['Drag a sensor onto the insole, or type its X and Y', 'Sensor auf die Sohle ziehen oder X und Y eingeben'],
      ['Upload your own insole shape (PNG, JPG, SVG), with undo and redo', 'Eigene Sohlenform hochladen (PNG, JPG, SVG), mit Rückgängig und Wiederholen'],
      ['Units in N, kg or raw counts; zero all sensors in one click', 'Einheiten N, kg oder Rohwerte; alle Sensoren mit einem Klick nullen'],
    ],
  },
  {
    tab: 1,
    en: 'Calibration: from raw counts to force',
    de: 'Kalibrierung: von Rohwerten zur Kraft',
    lines: [
      ['Connect a reference load cell over serial', 'Referenz-Wägezelle seriell verbinden'],
      ['Set zero with no load to remove the offset', 'Nullpunkt ohne Last setzen, um den Offset zu entfernen'],
      ['Add points with known weights, at least 5', 'Punkte mit bekannten Gewichten hinzufügen, mindestens 5'],
      ['Fit a sigmoid curve and show the graph', 'Sigmoid-Kurve anpassen und als Graph zeigen'],
      ['Import and export calibration files', 'Kalibrierdateien importieren und exportieren'],
    ],
  },
  {
    tab: 2,
    en: 'Monitoring: live force over time',
    de: 'Monitoring: Kraft über die Zeit, live',
    modes: MONITOR_MODES,
    modeLabel: ['View', 'Ansicht'],
    lines: [
      ['Live plot for every sensor, time window 2 to 10 s', 'Live-Plot für jeden Sensor, Zeitfenster 2 bis 10 s'],
      ['Per-sensor view with peak and average', 'Einzelansicht mit Spitze und Mittelwert'],
      ['Freeze the display, then go back to live', 'Anzeige einfrieren, dann zurück zu live'],
      ['Record one gait cycle and play it back in a loop', 'Einen Gangzyklus aufnehmen und in Schleife abspielen'],
      ['Smoothing, unit switch and data export', 'Glättung, Einheitenwechsel und Datenexport'],
    ],
  },
  {
    tab: 3,
    sub: 0,
    en: 'Visualization: 2D pressure heatmap',
    de: 'Visualisierung: 2D-Druck-Heatmap',
    modes: HEAT_MODES,
    modeLabel: ['Display mode', 'Darstellung'],
    lines: [
      ['5 display modes, switched while data streams in', '5 Darstellungen, umschaltbar während Daten laufen'],
      ['Centre of pressure marker and trail', 'Marker und Spur des Druckmittelpunkts'],
      ['Colour maps: turbo, viridis, plasma, inferno, hot', 'Farbskalen: turbo, viridis, plasma, inferno, hot'],
      ['Tune smoothing (sigma) and IDW sharpness', 'Glättung (Sigma) und IDW-Schärfe einstellen'],
      ['Record, then export as PNG or CSV', 'Aufnehmen, dann als PNG oder CSV exportieren'],
    ],
  },
  {
    tab: 3,
    sub: 1,
    en: 'Visualization: 3D mesh',
    de: 'Visualisierung: 3D-Mesh',
    modes: VIEWS,
    modeLabel: ['Camera', 'Kamera'],
    lines: [
      ['The mesh rises with the load on each sensor', 'Das Mesh hebt sich mit der Last auf jedem Sensor'],
      ['4 camera views; custom elevation, azimuth and zoom', '4 Kameraansichten; Elevation, Azimut und Zoom frei wählbar'],
      ['Deformation and colour scale: automatic or fixed maximum', 'Verformungs- und Farbskala: automatisch oder festes Maximum'],
      ['Show sensor regions (Voronoi), mesh lines, grid and axes', 'Sensorregionen (Voronoi), Mesh-Linien, Raster und Achsen einblenden'],
      ['Mesh density adjustable, regenerated on demand', 'Mesh-Dichte einstellbar, Neuaufbau auf Knopfdruck'],
    ],
  },
];

const TABS = ['Setup', 'Calibration', 'Monitoring', 'Visualization'];
const SUBTABS = ['2D Heatmap', '3D Mesh'];
const LINE_COLOURS = [0.12, 0.38, 0.55, 0.72, 0.9].map((v) => {
  const [r, g, b] = colour(v);
  return `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
});

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2);

function theme(el) {
  const css = getComputedStyle(el);
  const get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    ink1: get('--ink-1', '#ece9e2'),
    ink2: get('--ink-2', '#b9b4aa'),
    ink3: get('--ink-3', '#8a857c'),
    line: get('--line', '#2e2c29'),
    clay: get('--clay', '#d97a4a'),
    mono: get('--font-mono', 'monospace'),
  };
}

// Places the insole (x from X0 to X1, y from heel 0 to toe 1) in a box.
function fitInsole(left, top, width, height) {
  const scale = Math.min(width / (X1 - X0), height);
  const w = (X1 - X0) * scale;
  const ox = left + (width - w) / 2;
  const oy = top + (height - scale) / 2;
  return {
    px: (x) => ox + ((x - X0) / (X1 - X0)) * w,
    py: (y) => oy + (1 - y) * scale,
    ox,
    oy,
    w,
    h: scale,
  };
}

function outlinePath(ctx, f) {
  ctx.beginPath();
  OUTLINE.forEach(([x, y], k) => (k ? ctx.lineTo(f.px(x), f.py(y)) : ctx.moveTo(f.px(x), f.py(y))));
  ctx.closePath();
}

function cop(forces) {
  const total = forces.reduce((a, b) => a + b, 0);
  if (total < 8) return null;
  return [
    SENSORS.reduce((a, [x], k) => a + x * forces[k], 0) / total,
    SENSORS.reduce((a, [, y], k) => a + y * forces[k], 0) / total,
  ];
}

// ---- Setup: sensor 3 is dragged onto its place, then live readings show.
function drawSetup(ctx, w, h, t, local, forces) {
  const f = fitInsole(w * 0.08, 16, w * 0.84, h - 32);
  ctx.save();
  outlinePath(ctx, f);
  ctx.fillStyle = 'rgba(236, 233, 226, 0.05)';
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.06)';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 1; g += 0.05) {
    ctx.beginPath();
    ctx.moveTo(f.px(X0), f.py(g));
    ctx.lineTo(f.px(X1), f.py(g));
    ctx.stroke();
  }
  for (let g = X0; g <= X1; g += 0.05) {
    ctx.beginPath();
    ctx.moveTo(f.px(g), f.py(0));
    ctx.lineTo(f.px(g), f.py(1));
    ctx.stroke();
  }
  ctx.restore();
  outlinePath(ctx, f);
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const drag = ease(clamp((local - 0.12) / 0.4));
  const placed = local > 0.55;
  const from = [0.62, 0.43];
  const [tx, ty] = SENSORS[2];
  const sx = from[0] + (tx - from[0]) * drag;
  const sy = from[1] + (ty - from[1]) * drag;

  if (!placed) {
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = t.clay;
    ctx.beginPath();
    ctx.arc(f.px(tx), f.py(ty), 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.font = `500 10px ${t.mono}`;
  ctx.textAlign = 'left';
  SENSORS.forEach(([x, y], k) => {
    const cx = k === 2 ? f.px(sx) : f.px(x);
    const cy = k === 2 ? f.py(sy) : f.py(y);
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = k === 2 && !placed ? t.clay : '#1b1a18';
    ctx.fill();
    ctx.strokeStyle = t.clay;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = k === 2 && !placed ? '#1b1a18' : t.ink1;
    ctx.textAlign = 'center';
    ctx.fillText(String(k + 1), cx, cy + 3.5);
    if (placed) {
      ctx.textAlign = 'left';
      ctx.fillStyle = t.ink2;
      ctx.fillText(`${(forces[k] / 9.81).toFixed(1)} kg`, cx + 12, cy + 3.5);
    }
  });

  if (!placed) {
    // Pointer and the coordinates the app shows while dragging.
    const cx = f.px(sx) + 3;
    const cy = f.py(sy) + 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.lineTo(cx + 4, cy + 10);
    ctx.lineTo(cx + 10, cy + 11);
    ctx.closePath();
    ctx.fillStyle = t.ink1;
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = t.ink2;
    ctx.fillText(`X ${sx.toFixed(3)}  Y ${sy.toFixed(3)}`, Math.min(cx + 14, w - 130), cy + 26);
  }
}

// ---- Calibration: points with known weights, then the sigmoid fit.
const CAL_W = [0, 1, 2, 4, 6, 8, 10, 13, 16, 20];
const sig = (x) => 1 / (1 + Math.exp(-(x - 7) / 3));
const calRaw = (x) => ((sig(x) - sig(0)) / (sig(20) - sig(0))) * 3800;
const JITTER = [40, -60, 70, -30, 50, -80, 60, -40, 30, -20];

function drawAxes(ctx, t, box, xLabel, yLabel) {
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 1;
  for (let k = 0; k <= 4; k += 1) {
    const y = box.top + (box.h * k) / 4;
    ctx.beginPath();
    ctx.moveTo(box.left, y);
    ctx.lineTo(box.left + box.w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = t.ink3;
  ctx.beginPath();
  ctx.moveTo(box.left, box.top);
  ctx.lineTo(box.left, box.top + box.h);
  ctx.lineTo(box.left + box.w, box.top + box.h);
  ctx.stroke();
  ctx.font = `400 10px ${t.mono}`;
  ctx.fillStyle = t.ink3;
  ctx.textAlign = 'right';
  ctx.fillText(xLabel, box.left + box.w, box.top + box.h + 16);
  ctx.textAlign = 'left';
  ctx.fillText(yLabel, box.left + 4, box.top - 6);
}

function drawCalibration(ctx, w, h, t, local) {
  const box = { left: 36, top: 26, w: w - 56, h: h - 58 };
  drawAxes(ctx, t, box, 'known weight (kg) →', '↑ sensor reading (raw)');
  const px = (x) => box.left + (x / 20) * box.w;
  const py = (r) => box.top + box.h - (r / 4000) * box.h;

  const shown = Math.floor(clamp(local / 0.5) * CAL_W.length + 0.001);
  const curve = clamp((local - 0.52) / 0.3);
  if (curve > 0) {
    ctx.strokeStyle = t.clay;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 100 * curve; k += 1) {
      const x = (k / 100) * 20;
      if (k === 0) ctx.moveTo(px(x), py(calRaw(x)));
      else ctx.lineTo(px(x), py(calRaw(x)));
    }
    ctx.stroke();
  }
  CAL_W.slice(0, shown).forEach((x, k) => {
    ctx.beginPath();
    ctx.arc(px(x), py(calRaw(x) + JITTER[k]), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = t.ink1;
    ctx.fill();
  });
  ctx.font = `500 10px ${t.mono}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = t.ink2;
  ctx.fillText(`${shown} / ${CAL_W.length} points`, box.left + 10, box.top + 14);
  if (curve >= 1) {
    ctx.fillStyle = t.clay;
    ctx.fillText('sigmoid fit', box.left + 10, box.top + 30);
    // A live reading moving along the fitted curve.
    const x = 10 + Math.sin(performance.now() / 700) * 6;
    ctx.beginPath();
    ctx.arc(px(x), py(calRaw(x)), 5, 0, Math.PI * 2);
    ctx.strokeStyle = t.ink1;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ---- Monitoring: a scrolling 5 s window of all five sensors.
function drawMonitoring(ctx, w, h, t, mode, now) {
  const box = { left: 36, top: 26, w: w - 56, h: h - 58 };
  drawAxes(ctx, t, box, 'time (5 s window) →', '↑ force (N)');
  const span = 5000;
  const px = (k) => box.left + (k / 120) * box.w;
  const py = (v) => box.top + box.h - (v / MAX_FORCE) * box.h;
  const series = SENSORS.map(() => []);
  for (let k = 0; k <= 120; k += 1) {
    const time = now - span + (k / 120) * span;
    const forces = forcesAt((((time % GAIT_MS) + GAIT_MS) % GAIT_MS) / GAIT_MS);
    forces.forEach((v, s) => series[s].push(v));
  }
  const single = mode === 1;
  series.forEach((vals, s) => {
    if (single && s !== 0) return;
    ctx.strokeStyle = LINE_COLOURS[s];
    ctx.lineWidth = single ? 2 : 1.5;
    ctx.beginPath();
    vals.forEach((v, k) => (k ? ctx.lineTo(px(k), py(v)) : ctx.moveTo(px(k), py(v))));
    ctx.stroke();
  });
  ctx.font = `500 10px ${t.mono}`;
  ctx.textAlign = 'left';
  if (single) {
    const peak = Math.max(...series[0]);
    const avg = series[0].reduce((a, b) => a + b, 0) / series[0].length;
    [
      [peak, 'peak'],
      [avg, 'avg'],
    ].forEach(([v, label]) => {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = t.ink3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(box.left, py(v));
      ctx.lineTo(box.left + box.w, py(v));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = t.ink2;
      ctx.fillText(`${label} ${v.toFixed(0)} N`, box.left + box.w - 78, py(v) - 5);
    });
    ctx.fillStyle = LINE_COLOURS[0];
    ctx.fillText('S1', box.left + 10, box.top + 14);
  } else {
    LINE_COLOURS.forEach((c, s) => {
      ctx.fillStyle = c;
      ctx.fillText(`S${s + 1}`, box.left + 10 + s * 30, box.top + 14);
    });
  }
}

// ---- 2D heatmap in the app's five display modes.
const GW = 72;
const GH = Math.round(GW / (X1 - X0));

function buildGrid() {
  const cells = [];
  for (let r = 0; r < GH; r += 1) {
    for (let c = 0; c < GW; c += 1) {
      const x = X0 + ((c + 0.5) / GW) * (X1 - X0);
      const y = 1 - (r + 0.5) / GH;
      if (inside(x, y)) {
        const d = SENSORS.map(([sx, sy]) => Math.hypot(x - sx, y - sy));
        let near = 0;
        d.forEach((v, k) => {
          if (v < d[near]) near = k;
        });
        cells.push({ r, c, d, near, g: d.map((v) => Math.exp(-(v * v) / (2 * 0.1 * 0.1))) });
      }
    }
  }
  return cells;
}

function drawHeatmap(ctx, w, h, t, mode, forces, grid, buffer, trail) {
  const f = fitInsole(w * 0.08, 14, w * 0.84, h - 28);
  const vals = new Float32Array(GW * GH).fill(-1);
  grid.forEach((cell) => {
    let v = 0;
    if (mode === 0 || mode === 3) {
      for (let s = 0; s < 5; s += 1) v += cell.g[s] * forces[s];
    } else if (mode === 1) {
      v = forces[cell.near];
    } else if (mode === 2) {
      let num = 0;
      let den = 0;
      for (let s = 0; s < 5; s += 1) {
        const q = 1 / Math.max(cell.d[s], 0.01) ** 2;
        num += q * forces[s];
        den += q;
      }
      v = (num / den) * 1.6;
    }
    v /= MAX_FORCE;
    if (mode === 3) v = Math.floor(clamp(v) * 8) / 8;
    vals[cell.r * GW + cell.c] = v;
  });

  ctx.save();
  outlinePath(ctx, f);
  ctx.clip();
  if (mode === 4) {
    ctx.fillStyle = 'rgba(236, 233, 226, 0.05)';
    ctx.fillRect(0, 0, w, h);
  } else {
    const img = buffer.ctx.createImageData(GW, GH);
    grid.forEach(({ r, c }) => {
      const i = r * GW + c;
      let [cr, cg, cb] = colour(vals[i] + 0.02);
      if (mode === 3) {
        const right = c + 1 < GW ? vals[i + 1] : -1;
        const down = r + 1 < GH ? vals[i + GW] : -1;
        if ((right >= 0 && right !== vals[i]) || (down >= 0 && down !== vals[i])) {
          cr *= 0.35;
          cg *= 0.35;
          cb *= 0.35;
        }
      }
      img.data[i * 4] = cr;
      img.data[i * 4 + 1] = cg;
      img.data[i * 4 + 2] = cb;
      img.data[i * 4 + 3] = 240;
    });
    buffer.ctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = mode !== 1 && mode !== 3;
    ctx.drawImage(buffer.canvas, f.ox, f.oy, f.w, f.h);
  }
  ctx.restore();
  outlinePath(ctx, f);
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (mode === 4) {
    SENSORS.forEach(([x, y], k) => {
      const v = forces[k] / MAX_FORCE;
      const [r, g, b] = colour(v + 0.02);
      ctx.beginPath();
      ctx.arc(f.px(x), f.py(y), 4 + v * 14, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.9)`;
      ctx.fill();
    });
  }

  const p = cop(forces);
  if (p) trail.push(p);
  if (trail.length > 36 || (!p && trail.length)) trail.shift();
  if (trail.length > 1) {
    ctx.beginPath();
    trail.forEach(([x, y], k) => (k ? ctx.lineTo(f.px(x), f.py(y)) : ctx.moveTo(f.px(x), f.py(y))));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (p) {
    ctx.beginPath();
    ctx.arc(f.px(p[0]), f.py(p[1]), 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.font = `500 9px ${t.mono}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = t.ink2;
  SENSORS.forEach(([x, y], k) => ctx.fillText(`S${k + 1}`, f.px(x) + 12, f.py(y) + 3));
  ctx.fillText('COP', 8, h - 10);
}

// ---- 3D mesh seen from the app's camera presets.
function drawMesh3D(ctx, w, h, t, mesh, forces, elevationDeg, azimuthDeg) {
  // The app's azimuth 0 looks along the insole's width; turn by 90° to match.
  const az = ((azimuthDeg + 90) * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const scale = Math.min((w - 40) / 1.04, (h - 40) / 0.78);
  const cx = w / 2;
  const cy = h * 0.56;
  const lift = 0.0017;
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
  const proj = mesh.pts.map((p) => {
    let z = 0;
    for (let s = 0; s < forces.length; s += 1) z += p.infl[s] * forces[s];
    return { ...project(p.x, p.y, z * lift), v: z / MAX_FORCE };
  });
  const order = mesh.tris
    .map((tri) => ({ tri, d: proj[tri[0]].depth + proj[tri[1]].depth + proj[tri[2]].depth }))
    .sort((a, b) => b.d - a.d);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.5;
  order.forEach(({ tri }) => {
    const [a, b, c] = tri.map((k) => proj[k]);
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
  ctx.font = `500 10px ${t.mono}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = t.ink2;
  ctx.fillText(`elev ${Math.round(elevationDeg)}°  azim ${Math.round(azimuthDeg)}°`, 8, h - 10);
}

export default function AppTour() {
  const de = useGerman();
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const barRef = useRef(null);
  const control = useRef({ step: 0, start: null, paused: false, pausedAt: 0, hover: false });
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = (next) => {
    const c = control.current;
    c.step = (next + STEPS.length) % STEPS.length;
    c.start = performance.now();
    c.pausedAt = c.start;
    setStep(c.step);
    setMode(0);
  };

  const togglePause = () => {
    // The frame loop shifts the step's start time when the hold ends.
    const c = control.current;
    c.paused = !c.paused;
    setPaused(c.paused);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const t = theme(canvas);
    const grid = buildGrid();
    const mesh = buildMesh();
    const off = document.createElement('canvas');
    off.width = GW;
    off.height = GH;
    const buffer = { canvas: off, ctx: off.getContext('2d') };
    const trail = [];
    const c = control.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      c.paused = true;
      setPaused(true);
    }
    let lastMode = 0;
    let frame = 0;
    let running = false;

    const render = (now) => {
      if (!canvasRef.current) return;
      if (c.start === null) {
        c.start = now;
        c.pausedAt = now;
      }
      const hold = c.paused || c.hover;
      if (hold && !c.holding) c.pausedAt = now;
      if (!hold && c.holding) c.start += now - c.pausedAt;
      c.holding = hold;
      let elapsed = (hold ? c.pausedAt : now) - c.start;
      if (elapsed >= STEP_DURATION) {
        c.step = (c.step + 1) % STEPS.length;
        c.start = now;
        elapsed = 0;
        trail.length = 0;
        setStep(c.step);
      }
      const local = still ? 0.95 : clamp(elapsed / STEP_DURATION);
      const s = STEPS[c.step];
      const m = s.modes ? Math.min(s.modes.length - 1, Math.floor(local * s.modes.length)) : 0;
      if (m !== lastMode) {
        lastMode = m;
        setMode(m);
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${local})`;

      const gaitTime = still ? GAIT_MS * 0.5 : now;
      const forces = forcesAt((gaitTime % GAIT_MS) / GAIT_MS);
      const { ctx, width, height } = sizeCanvas(canvas);
      ctx.clearRect(0, 0, width, height);
      if (c.step === 0) drawSetup(ctx, width, height, t, local, forces);
      else if (c.step === 1) drawCalibration(ctx, width, height, t, local);
      else if (c.step === 2) drawMonitoring(ctx, width, height, t, m, gaitTime);
      else if (c.step === 3) drawHeatmap(ctx, width, height, t, m, forces, grid, buffer, trail);
      else {
        const [, , elev, azim] = VIEWS[m];
        const sweep = 45 + Math.sin(now / 1800) * 70;
        drawMesh3D(ctx, width, height, t, mesh, forces, elev, azim === null ? sweep : azim);
      }
    };
    const loop = (now) => {
      render(now);
      if (running) frame = window.requestAnimationFrame(loop);
    };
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
    render(performance.now());
    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const current = STEPS[step];
  const hold = (value) => () => {
    control.current.hover = value;
  };

  return (
    <figure
      ref={wrapRef}
      className={styles.wrap}
      onMouseEnter={hold(true)}
      onMouseLeave={hold(false)}
      onFocus={hold(true)}
      onBlur={hold(false)}
    >
      <div className={styles.titleBar}>
        <span className={styles.lights} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={styles.appName}>NanoSen Force Sensor Application v1.6</span>
      </div>
      <div className={styles.tabs} role="group" aria-label={de ? 'Tabs der App' : 'App tabs'}>
        {TABS.map((name, i) => (
          <button
            key={name}
            type="button"
            className={current.tab === i ? `${styles.tab} ${styles.tabOn}` : styles.tab}
            aria-pressed={current.tab === i}
            onClick={() => goTo(STEPS.findIndex((s) => s.tab === i))}
          >
            {name}
          </button>
        ))}
      </div>
      <div className={styles.progress} aria-hidden="true">
        <i ref={barRef} />
      </div>
      {current.tab === 3 && (
        <div className={styles.subTabs}>
          {SUBTABS.map((name, i) => (
            <button
              key={name}
              type="button"
              className={current.sub === i ? `${styles.subTab} ${styles.subOn}` : styles.subTab}
              aria-pressed={current.sub === i}
              onClick={() => goTo(3 + i)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className={styles.body}>
        <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={de ? current.de : current.en} />
        <div className={styles.side}>
          <p className={styles.stepTitle}>
            <span>
              {step + 1} / {STEPS.length}
            </span>{' '}
            {de ? current.de : current.en}
          </p>
          {current.modes && (
            <div className={styles.group}>
              <span className={styles.groupLabel}>{current.modeLabel[de ? 1 : 0]}</span>
              <ul className={styles.modes}>
                {current.modes.map((item, i) => (
                  <li key={item[0]} className={i === mode ? styles.modeOn : undefined}>
                    {item[de ? 1 : 0]}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul key={step} className={styles.features}>
            {current.lines.map(([en, deLine], i) => (
              <li key={en} style={{ animationDelay: `${0.15 + i * 0.45}s` }}>
                {de ? deLine : en}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => goTo(control.current.step - 1)} aria-label={de ? 'Vorheriger Tab' : 'Previous tab'}>
          ←
        </button>
        <button type="button" onClick={togglePause} aria-label={paused ? (de ? 'Abspielen' : 'Play') : de ? 'Pause' : 'Pause'}>
          {paused ? '▶' : '❚❚'}
        </button>
        <button type="button" onClick={() => goTo(control.current.step + 1)} aria-label={de ? 'Nächster Tab' : 'Next tab'}>
          →
        </button>
        <figcaption className={styles.caption}>
          {de
            ? 'Rundgang durch die Tabs und Funktionen der App, die ich gebaut habe. Im Browser nachgezeichnet; Kräfte und Kalibrierpunkte sind simuliert.'
            : 'A tour of the tabs and features of the app I built. Redrawn in the browser; forces and calibration points are simulated.'}
        </figcaption>
      </div>
    </figure>
  );
}
