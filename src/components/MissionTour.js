import React, { useEffect, useRef, useState } from 'react';
import styles from './AppTour.module.css';
import useGerman from './useGerman';
import { sizeCanvas } from './InsoleLive';

// A guided tour of one thesis mission, stage by stage, in the order of the task
// program (face_and_pick.py on the robot). Every number in the text is the same
// as in the Pipeline and Constraint sections of the thesis page, which take them
// from the submitted thesis. The drawings are schematic and redrawn in the
// browser: positions, paths and timings are illustrative, not recorded data.

const STEP_DURATION = 9000;
const CUBE = 24.7;
const TABLE_H = 130;

const STEPS = [
  {
    tab: 'Drive',
    tabDe: 'Fahren',
    en: 'Drive to the station',
    de: 'Zur Station fahren',
    lines: [
      ['Nav2 drives the base to a waypoint in front of the pick table', 'Nav2 fährt die Basis zu einem Wegpunkt vor dem Greiftisch'],
      ['Localised in a known map with AMCL', 'Lokalisiert in einer bekannten Karte mit AMCL'],
      ['Reached the waypoint every time, in simulation and on the robot', 'Wegpunkt jedes Mal erreicht, in der Simulation und am Roboter'],
      ['But often more than 10° off the station heading', 'Aber oft mehr als 10° neben der Stationsausrichtung'],
      ['Not good enough for a grasp, so three corrections follow', 'Für einen Griff nicht genau genug, daher folgen drei Korrekturen'],
    ],
  },
  {
    tab: 'Square',
    tabDe: 'Ausrichten',
    en: 'Turn, centre, square',
    de: 'Drehen, zentrieren, ausrichten',
    modes: [
      ['Turn', 'Drehen'],
      ['Centre', 'Zentrieren'],
      ['Square', 'Ausrichten'],
    ],
    modeLabel: ['Correction', 'Korrektur'],
    lines: [
      ['Turn to the station heading', 'Auf die Stationsausrichtung drehen'],
      ['Shift sideways until the cube is centred', 'Seitlich versetzen, bis der Würfel mittig ist'],
      ['Square the base to the table edge with the laser scan', 'Basis mit dem Laserscan gerade zur Tischkante ausrichten'],
      ['Less than 1° from the station heading on average (main simulation batch)', 'Im Mittel weniger als 1° von der Stationsausrichtung (Haupt-Simulationsbatch)'],
    ],
  },
  {
    tab: 'Find',
    tabDe: 'Finden',
    en: 'Find the cube twice',
    de: 'Den Würfel zweimal finden',
    modes: [
      ['Far reading', 'Messung aus der Ferne'],
      ['Close reading', 'Messung aus der Nähe'],
    ],
    modeLabel: ['Camera', 'Kamera'],
    lines: [
      ['HSV colour filter plus the depth image give the cube pose', 'HSV-Farbfilter plus Tiefenbild liefern die Würfelpose'],
      ['The real camera’s range error grows with distance', 'Der Entfernungsfehler der echten Kamera wächst mit dem Abstand'],
      ['So the far reading is only used to drive closer', 'Die Messung aus der Ferne dient daher nur zum Näherfahren'],
      ['A second, close reading sets the actual grasp', 'Eine zweite Messung aus der Nähe legt den eigentlichen Griff fest'],
      ['The position is latched before the camera loses it', 'Die Position wird gespeichert, bevor die Kamera sie verliert'],
    ],
  },
  {
    tab: 'Dock',
    tabDe: 'Andocken',
    en: 'Dock blind',
    de: 'Blind andocken',
    lines: [
      ['The camera sees nothing closer than about 0.30 m', 'Die Kamera sieht nichts, was näher als etwa 0,30 m ist'],
      ['The arm reaches only about 0.24 m in front of the base', 'Der Arm reicht nur etwa 0,24 m vor die Basis'],
      ['So the last stretch runs on wheel odometry alone', 'Die letzte Strecke läuft daher nur auf Rad-Odometrie'],
      ['A bumper guard from the laser scan stops the base within 72 mm', 'Ein Stoßfänger-Schutz aus dem Laserscan stoppt die Basis unter 72 mm'],
      ['It fired 4–6 mm before contact in the first trial series', 'In der ersten Versuchsreihe löste er 4–6 mm vor dem Kontakt aus'],
    ],
  },
  {
    tab: 'Grasp',
    tabDe: 'Greifen',
    en: 'Grasp and check',
    de: 'Greifen und prüfen',
    modes: [
      ['Plan', 'Planen'],
      ['Close', 'Schließen'],
      ['Lift 50 mm', '50 mm anheben'],
      ['Check', 'Prüfen'],
    ],
    modeLabel: ['Grasp', 'Griff'],
    lines: [
      ['Top-down grasp planned with MoveIt 2', 'Griff von oben, geplant mit MoveIt 2'],
      ['No force sensor, so the grip is checked from the motor readback', 'Kein Kraftsensor, daher Prüfung über die Motor-Rückmeldung'],
      ['0 means it closed on air, 37 means it holds a 24.7 mm cube', '0 heißt ins Leere gegriffen, 37 heißt hält einen 24,7-mm-Würfel'],
      ['Read only after a 50 mm lift: it drifts between 39 and 65 while settling', 'Erst nach 50 mm Anheben gelesen: beim Setzen schwankt er zwischen 39 und 65'],
      ['Every attempted grasp held: 50 of 50 on the real robot', 'Jeder versuchte Griff hielt: 50 von 50 am echten Roboter'],
    ],
  },
  {
    tab: 'Carry',
    tabDe: 'Transport',
    en: 'Carry and dock on the tag',
    de: 'Transportieren und am Tag andocken',
    modes: [
      ['Carry', 'Transport'],
      ['Dock on tag', 'Am Tag andocken'],
    ],
    modeLabel: ['Stage', 'Phase'],
    lines: [
      ['The arm folds up for the drive', 'Der Arm klappt für die Fahrt ein'],
      ['The base drives to the place table', 'Die Basis fährt zum Ablagetisch'],
      ['An AprilTag on the table front gives the dock pose', 'Ein AprilTag an der Tischfront liefert die Andockpose'],
      ['Independent of how well the map is localised', 'Unabhängig davon, wie gut die Lokalisierung in der Karte ist'],
    ],
  },
  {
    tab: 'Place',
    tabDe: 'Ablegen',
    en: 'Hover, then place',
    de: 'Schweben, dann ablegen',
    modes: [
      ['Hover', 'Schweben'],
      ['Lower', 'Absenken'],
      ['Release', 'Loslassen'],
    ],
    modeLabel: ['Place', 'Ablegen'],
    lines: [
      ['The arm stops in a hover pose above the target first', 'Der Arm hält zuerst in einer Schwebepose über dem Ziel'],
      ['The alignment is checked before the fingers open', 'Die Ausrichtung wird geprüft, bevor sich die Finger öffnen'],
      ['Then it lowers the cube onto the stack and releases', 'Dann senkt er den Würfel auf den Stapel und lässt los'],
      ['Three times, each cube on the last', 'Dreimal, jeder Würfel auf den vorherigen'],
      ['7 of the last 10 real missions built the full stack in one start', '7 der letzten 10 echten Missionen bauten den ganzen Stapel in einem Start'],
    ],
  },
];

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2);
const lerp = (a, b, v) => a + (b - a) * v;
const phase = (local, from, to) => ease(clamp((local - from) / (to - from)));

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
    cube: '#4a8fe0',
    laser: '#e05a5a',
  };
}

function label(ctx, t, text, x, y, colour, align = 'left') {
  ctx.font = `500 10px ${t.mono}`;
  ctx.textAlign = align;
  ctx.fillStyle = colour || t.ink2;
  ctx.fillText(text, x, y);
}

// ---------------------------------------------------------------- top view
// World in metres: x to the right, y up. Pick table A on the left, place
// table B on the right, the robot starts between them.
const WORLD = { w: 3.2, h: 2.0 };
const TABLE_A = { x: 0.75, y: 1.62, w: 0.7, h: 0.42 };
const TABLE_B = { x: 2.45, y: 1.62, w: 0.7, h: 0.42 };
const STATION_A = { x: 0.75, y: 0.98 };
const STATION_B = { x: 2.45, y: 1.2 };
const START = { x: 1.6, y: 0.3 };
const CUBE_A = { x: 0.82, y: 1.5 };

function topFrame(w, h) {
  const s = Math.min((w - 20) / WORLD.w, (h - 30) / WORLD.h);
  const ox = (w - WORLD.w * s) / 2;
  const oy = (h - WORLD.h * s) / 2 + 4;
  return { s, px: (x) => ox + x * s, py: (y) => oy + (WORLD.h - y) * s };
}

function drawFloor(ctx, t, f) {
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= WORLD.w + 0.001; x += 0.2) {
    ctx.beginPath();
    ctx.moveTo(f.px(x), f.py(0));
    ctx.lineTo(f.px(x), f.py(WORLD.h));
    ctx.stroke();
  }
  for (let y = 0; y <= WORLD.h + 0.001; y += 0.2) {
    ctx.beginPath();
    ctx.moveTo(f.px(0), f.py(y));
    ctx.lineTo(f.px(WORLD.w), f.py(y));
    ctx.stroke();
  }
}

function drawTable(ctx, t, f, table, name, cubes, tag) {
  const x = f.px(table.x - table.w / 2);
  const y = f.py(table.y + table.h / 2);
  ctx.fillStyle = 'rgba(236, 233, 226, 0.08)';
  ctx.fillRect(x, y, table.w * f.s, table.h * f.s);
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, table.w * f.s, table.h * f.s);
  label(ctx, t, name, x + 6, y + 14, t.ink3);
  const c = CUBE / 1000;
  cubes.forEach(([cx, cy]) => {
    ctx.fillStyle = t.cube;
    ctx.fillRect(f.px(cx - c), f.py(cy + c), c * 2 * f.s, c * 2 * f.s);
  });
  if (tag) {
    // AprilTag on the table front.
    const size = Math.max(10, 0.1 * f.s);
    const tx = f.px(table.x) - size / 2;
    const ty = f.py(table.y - table.h / 2) - size / 2;
    ctx.fillStyle = '#ece9e2';
    ctx.fillRect(tx, ty, size, size);
    ctx.fillStyle = '#1b1a18';
    const q = size / 5;
    [
      [1, 1],
      [3, 1],
      [2, 2],
      [1, 3],
      [3, 3],
    ].forEach(([a, b]) => ctx.fillRect(tx + a * q, ty + b * q, q, q));
  }
}

// Robot seen from above. heading in radians, 0 = facing +x.
function drawRobot(ctx, t, f, x, y, heading, opts = {}) {
  const L = 0.32 * f.s;
  const W = 0.24 * f.s;
  ctx.save();
  ctx.translate(f.px(x), f.py(y));
  ctx.rotate(-heading);
  ctx.fillStyle = '#2a2826';
  ctx.fillRect(-L / 2, -W / 2 - 4, L, 4);
  ctx.fillRect(-L / 2, W / 2, L, 4);
  ctx.fillStyle = '#3a3734';
  ctx.strokeStyle = t.clay;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(-L / 2, -W / 2, L, W);
  ctx.fill();
  ctx.stroke();
  // Arm: folded on top, or reaching forward.
  ctx.strokeStyle = t.ink1;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-L * 0.1, 0);
  ctx.lineTo(opts.reach ? L * 0.75 : L * 0.12, 0);
  ctx.stroke();
  if (opts.cube) {
    const c = (CUBE / 1000) * f.s;
    ctx.fillStyle = t.cube;
    ctx.fillRect(L * 0.12 - c, -c, c * 2, c * 2);
  }
  // Heading arrow.
  ctx.fillStyle = t.clay;
  ctx.beginPath();
  ctx.moveTo(L / 2 + 7, 0);
  ctx.lineTo(L / 2 + 1, -4);
  ctx.lineTo(L / 2 + 1, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function bezier(p0, p1, p2, p3, v) {
  const u = 1 - v;
  return {
    x: u * u * u * p0.x + 3 * u * u * v * p1.x + 3 * u * v * v * p2.x + v * v * v * p3.x,
    y: u * u * u * p0.y + 3 * u * u * v * p1.y + 3 * u * v * v * p2.y + v * v * v * p3.y,
  };
}

function dashedPath(ctx, f, pts, colour) {
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  pts.forEach((p, k) => (k ? ctx.lineTo(f.px(p.x), f.py(p.y)) : ctx.moveTo(f.px(p.x), f.py(p.y))));
  ctx.stroke();
  ctx.setLineDash([]);
}

function goalMarker(ctx, t, f, p, heading) {
  ctx.strokeStyle = t.ink3;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(f.px(p.x), f.py(p.y), 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(f.px(p.x), f.py(p.y));
  ctx.lineTo(f.px(p.x) + Math.cos(heading) * 22, f.py(p.y) - Math.sin(heading) * 22);
  ctx.stroke();
}

const UP = Math.PI / 2;
const OFF = (13 * Math.PI) / 180;
const A_CUBES = [
  [0.68, 1.5],
  [CUBE_A.x, CUBE_A.y],
  [0.96, 1.5],
];

function drawScene(ctx, t, f, aCubes, bCubes) {
  drawFloor(ctx, t, f);
  drawTable(ctx, t, f, TABLE_A, 'A · pick', aCubes, false);
  drawTable(ctx, t, f, TABLE_B, 'B · place', bCubes, true);
}

function drawDrive(ctx, w, h, t, local) {
  const f = topFrame(w, h);
  drawScene(ctx, t, f, A_CUBES, []);
  const c1 = { x: 1.5, y: 0.75 };
  const c2 = { x: 0.95, y: 0.6 };
  const end = { x: STATION_A.x + 0.04, y: STATION_A.y - 0.03 };
  const path = [];
  for (let k = 0; k <= 40; k += 1) path.push(bezier(START, c1, c2, end, k / 40));
  dashedPath(ctx, f, path, t.clay);
  goalMarker(ctx, t, f, STATION_A, UP);
  const v = phase(local, 0.05, 0.75);
  const p = bezier(START, c1, c2, end, v);
  const q = bezier(START, c1, c2, end, Math.min(1, v + 0.01));
  const tangent = Math.atan2(q.y - p.y, q.x - p.x);
  const heading = v < 0.99 ? lerp(tangent, UP + OFF, phase(v, 0.7, 1)) : UP + OFF;
  drawRobot(ctx, t, f, p.x, p.y, v < 0.01 ? UP : heading);
  label(ctx, t, 'Nav2 · AMCL', 10, 16, t.ink2);
  if (local > 0.78) {
    label(ctx, t, 'waypoint reached', 10, 32, t.ink2);
    label(ctx, t, 'heading > 10° off', 10, 48, t.clay);
  }
}

function drawSquare(ctx, w, h, t, local, mode) {
  const f = topFrame(w, h);
  drawScene(ctx, t, f, A_CUBES, []);
  goalMarker(ctx, t, f, STATION_A, UP);
  const turn = phase(local, 0.05, 0.3);
  const shift = phase(local, 0.38, 0.62);
  const square = phase(local, 0.72, 0.92);
  const heading = UP + OFF * (1 - turn) * 1 + (turn >= 1 ? (1 - square) * 0.05 : 0);
  const x = lerp(STATION_A.x + 0.04, CUBE_A.x, shift);
  const y = STATION_A.y - 0.03;
  // Centre line from the robot to the cube.
  if (mode >= 1) {
    ctx.setLineDash([2, 4]);
    ctx.strokeStyle = t.cube;
    ctx.beginPath();
    ctx.moveTo(f.px(x), f.py(y));
    ctx.lineTo(f.px(x), f.py(CUBE_A.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Laser points on the table edge and the fitted line.
  if (mode === 2) {
    const edge = TABLE_A.y - TABLE_A.h / 2;
    ctx.fillStyle = t.laser;
    for (let k = -6; k <= 6; k += 1) {
      const ex = x + k * 0.045;
      ctx.beginPath();
      ctx.arc(f.px(ex), f.py(edge) + Math.sin(k * 7.3) * 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = t.laser;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(f.px(x - 0.32), f.py(edge));
    ctx.lineTo(f.px(x + 0.32), f.py(edge));
    ctx.stroke();
  }
  drawRobot(ctx, t, f, x, y, heading);
  const err = ((heading - UP) * 180) / Math.PI;
  label(ctx, t, `heading error ${err.toFixed(1)}°`, 10, 16, mode === 2 && square >= 1 ? t.clay : t.ink2);
  label(ctx, t, ['turn to station heading', 'centre on the cube', 'square to the edge (laser)'][mode], 10, 32, t.ink3);
}

function drawFind(ctx, w, h, t, local, mode) {
  const f = topFrame(w, h);
  drawScene(ctx, t, f, A_CUBES, []);
  const near = phase(local, 0.42, 0.6);
  const y = lerp(STATION_A.y - 0.03, 1.2, near);
  const x = CUBE_A.x;
  // Camera field of view.
  const range = 0.55;
  ctx.fillStyle = 'rgba(217, 122, 74, 0.08)';
  ctx.beginPath();
  ctx.moveTo(f.px(x), f.py(y + 0.16));
  ctx.lineTo(f.px(x - 0.3), f.py(y + 0.16 + range));
  ctx.lineTo(f.px(x + 0.3), f.py(y + 0.16 + range));
  ctx.closePath();
  ctx.fill();
  drawRobot(ctx, t, f, x, y, UP);
  // Reading with its uncertainty: large from far, small from close.
  const show = mode === 0 ? local > 0.15 : local > 0.68;
  if (show) {
    const r = mode === 0 ? 0.07 : 0.018;
    const offset = mode === 0 ? 0.035 : 0.004;
    ctx.strokeStyle = t.clay;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(f.px(CUBE_A.x + offset), f.py(CUBE_A.y - offset), r * f.s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(f.px(CUBE_A.x + offset) - 4, f.py(CUBE_A.y - offset));
    ctx.lineTo(f.px(CUBE_A.x + offset) + 4, f.py(CUBE_A.y - offset));
    ctx.moveTo(f.px(CUBE_A.x + offset), f.py(CUBE_A.y - offset) - 4);
    ctx.lineTo(f.px(CUBE_A.x + offset), f.py(CUBE_A.y - offset) + 4);
    ctx.stroke();
  }
  // Inset: what the HSV filter keeps.
  const size = Math.min(84, w * 0.2);
  const ix = w - size - 10;
  const iy = h - size - 22;
  ctx.fillStyle = '#121110';
  ctx.fillRect(ix, iy, size, size);
  ctx.strokeStyle = t.line;
  ctx.strokeRect(ix, iy, size, size);
  const cells = 12;
  const blob = mode === 0 ? 1.4 : 3.2;
  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const d = Math.hypot(c - 5.5, r - 6);
      if (d < blob) {
        ctx.fillStyle = t.cube;
        ctx.fillRect(ix + (c * size) / cells, iy + (r * size) / cells, size / cells - 1, size / cells - 1);
      }
    }
  }
  label(ctx, t, 'HSV mask', ix, iy + size + 13, t.ink3);
  label(ctx, t, 'HSV + depth → cube pose', 10, 16, t.ink2);
  label(ctx, t, mode === 0 ? 'far: only to drive closer' : 'close: sets the grasp · latched', 10, 32, mode === 1 && local > 0.7 ? t.clay : t.ink3);
}

function drawCarry(ctx, w, h, t, local, mode) {
  const f = topFrame(w, h);
  const aLeft = A_CUBES.filter((_, k) => k !== 1);
  drawScene(ctx, t, f, aLeft, []);
  const from = { x: CUBE_A.x, y: 1.2 };
  const c1 = { x: CUBE_A.x + 0.1, y: 0.5 };
  const c2 = { x: STATION_B.x - 0.1, y: 0.5 };
  const path = [];
  for (let k = 0; k <= 40; k += 1) path.push(bezier(from, c1, c2, STATION_B, k / 40));
  dashedPath(ctx, f, path, t.clay);
  const v = phase(local, 0.05, 0.62);
  const p = bezier(from, c1, c2, STATION_B, v);
  const q = bezier(from, c1, c2, STATION_B, Math.min(1, v + 0.01));
  const heading = v < 0.99 ? Math.atan2(q.y - p.y, q.x - p.x) : UP;
  drawRobot(ctx, t, f, p.x, p.y, v < 0.01 ? -UP : lerp(heading, UP, phase(v, 0.85, 1)), { cube: true });
  if (mode === 1) {
    // Tag frame and the dock pose it gives.
    const tx = f.px(TABLE_B.x);
    const ty = f.py(TABLE_B.y - TABLE_B.h / 2);
    const a = phase(local, 0.66, 0.8);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = t.laser;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 26 * a, ty);
    ctx.stroke();
    ctx.strokeStyle = '#5ac08a';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx, ty + 26 * a);
    ctx.stroke();
    if (a >= 1) {
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = t.clay;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(f.px(STATION_B.x), f.py(STATION_B.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  label(ctx, t, 'arm folded · carrying cube', 10, 16, t.ink2);
  if (mode === 1) label(ctx, t, 'AprilTag → dock pose', 10, 32, local > 0.8 ? t.clay : t.ink3);
}

// ---------------------------------------------------------------- side view
// Millimetres: x forward, z up. The table edge is at x = 0.
function sideFrame(w, h) {
  const s = Math.min((w - 20) / 760, (h - 50) / 420);
  const ox = w * 0.62;
  const oy = h - 30;
  return { s, px: (x) => ox + x * s, pz: (z) => oy - z * s };
}

function drawGround(ctx, t, f, w) {
  ctx.strokeStyle = t.ink3;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, f.pz(0));
  ctx.lineTo(w, f.pz(0));
  ctx.stroke();
}

function drawSideTable(ctx, t, f, cubes) {
  ctx.fillStyle = 'rgba(236, 233, 226, 0.08)';
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.35)';
  ctx.lineWidth = 1;
  ctx.fillRect(f.px(0), f.pz(TABLE_H), 320 * f.s, TABLE_H * f.s);
  ctx.strokeRect(f.px(0), f.pz(TABLE_H), 320 * f.s, TABLE_H * f.s);
  cubes.forEach(([x, level]) => {
    ctx.fillStyle = t.cube;
    ctx.fillRect(f.px(x - CUBE / 2), f.pz(TABLE_H + (level + 1) * CUBE), CUBE * f.s - 1, CUBE * f.s - 1);
  });
}

const SHOULDER = { x: -95, z: 190 };
const LINK = 150;
const GRIP = 70;

// Base, camera and a two-link arm whose gripper points straight down at
// (gx, gz), the fingertip position. bumper is the front of the base.
function drawSideRobot(ctx, t, f, bumper, grip, opts = {}) {
  const base = { x: bumper - 320, z: 30 };
  ctx.fillStyle = '#2a2826';
  ctx.fillRect(f.px(base.x), f.pz(30), 320 * f.s, 30 * f.s);
  ctx.fillStyle = '#3a3734';
  ctx.strokeStyle = t.clay;
  ctx.lineWidth = 1.5;
  ctx.fillRect(f.px(base.x), f.pz(130), 320 * f.s, 100 * f.s);
  ctx.strokeRect(f.px(base.x), f.pz(130), 320 * f.s, 100 * f.s);
  // Camera on the front.
  ctx.fillStyle = t.ink2;
  ctx.fillRect(f.px(bumper - 30), f.pz(160), 26 * f.s, 18 * f.s);
  // Arm.
  const sh = { x: bumper + SHOULDER.x, z: SHOULDER.z };
  ctx.fillStyle = '#d9d6cf';
  ctx.fillRect(f.px(sh.x - 18), f.pz(sh.z), 36 * f.s, (sh.z - 130) * f.s);
  const wrist = { x: grip.x, z: grip.z + GRIP };
  const dx = wrist.x - sh.x;
  const dz = wrist.z - sh.z;
  const d = Math.min(Math.hypot(dx, dz), LINK * 2 - 0.01);
  const base0 = Math.atan2(dz, dx);
  const bend = Math.acos(d / (2 * LINK));
  const elbow = { x: sh.x + Math.cos(base0 + bend) * LINK, z: sh.z + Math.sin(base0 + bend) * LINK };
  const wr = { x: elbow.x + Math.cos(base0 - bend) * LINK, z: elbow.z + Math.sin(base0 - bend) * LINK };
  ctx.strokeStyle = '#d9d6cf';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(4, 22 * f.s);
  ctx.beginPath();
  ctx.moveTo(f.px(sh.x), f.pz(sh.z));
  ctx.lineTo(f.px(elbow.x), f.pz(elbow.z));
  ctx.lineTo(f.px(wr.x), f.pz(wr.z));
  ctx.stroke();
  ctx.lineWidth = Math.max(3, 14 * f.s);
  ctx.beginPath();
  ctx.moveTo(f.px(wr.x), f.pz(wr.z));
  ctx.lineTo(f.px(wr.x), f.pz(wr.z - GRIP + 14));
  ctx.stroke();
  ctx.lineCap = 'butt';
  // Fingers.
  const open = opts.open ?? 1;
  const gap = CUBE / 2 + 2 + open * 12;
  ctx.strokeStyle = t.ink1;
  ctx.lineWidth = 2;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(f.px(wr.x + side * gap), f.pz(wr.z - GRIP + 16));
    ctx.lineTo(f.px(wr.x + side * gap), f.pz(wr.z - GRIP - CUBE * 0.1));
    ctx.stroke();
  });
  if (opts.cube) {
    ctx.fillStyle = t.cube;
    ctx.fillRect(f.px(wr.x - CUBE / 2), f.pz(wr.z - GRIP + CUBE * 0.9), CUBE * f.s, CUBE * f.s);
  }
}

function bracket(ctx, t, f, x0, x1, z, text, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(f.px(x0), f.pz(z) - 4);
  ctx.lineTo(f.px(x0), f.pz(z) + 4);
  ctx.moveTo(f.px(x0), f.pz(z));
  ctx.lineTo(f.px(x1), f.pz(z));
  ctx.moveTo(f.px(x1), f.pz(z) - 4);
  ctx.lineTo(f.px(x1), f.pz(z) + 4);
  ctx.stroke();
  label(ctx, t, text, f.px(Math.min(x0, x1)), f.pz(z) - 7, colour);
}

const CUBE_X = 110;
const DOCKED = -18;
const FOLD = (bumper) => ({ x: bumper - 40, z: 330 });

function drawDock(ctx, w, h, t, local) {
  const f = sideFrame(w, h);
  drawGround(ctx, t, f, w);
  drawSideTable(ctx, t, f, [[CUBE_X, 0]]);
  const bumper = lerp(-300, DOCKED, phase(local, 0.08, 0.7));
  const cam = bumper - 17;
  // Camera blind zone: closer than 0.30 m from the camera.
  ctx.fillStyle = 'rgba(224, 90, 90, 0.08)';
  ctx.fillRect(f.px(cam), f.pz(400), 300 * f.s, 400 * f.s);
  const sees = CUBE_X - cam > 300;
  bracket(ctx, t, f, cam, cam + 300, 395, 'camera blind < 0.30 m', t.laser);
  bracket(ctx, t, f, bumper, bumper + 240, 365, 'arm reach ≈ 0.24 m', t.ink2);
  // Bumper guard from the laser scan.
  ctx.fillStyle = 'rgba(217, 122, 74, 0.18)';
  ctx.fillRect(f.px(bumper), f.pz(60), 72 * f.s, 40 * f.s);
  ctx.strokeStyle = t.laser;
  ctx.lineWidth = 0.8;
  for (let k = 0; k < 4; k += 1) {
    ctx.beginPath();
    ctx.moveTo(f.px(bumper), f.pz(80));
    ctx.lineTo(f.px(Math.min(0, bumper + 300)), f.pz(80 - 12 + k * 8));
    ctx.stroke();
  }
  drawSideRobot(ctx, t, f, bumper, FOLD(bumper), { open: 1 });
  label(ctx, t, sees ? 'camera: cube in view' : 'camera: out of range · odometry only', 10, 16, sees ? t.ink2 : t.clay);
  label(ctx, t, `odom ${((bumper + 300) / 1000).toFixed(3)} m`, 10, 32, t.ink3);
  label(ctx, t, `guard 72 mm`, f.px(bumper), f.pz(60) + 14, t.clay);
  if (local > 0.72) label(ctx, t, 'stopped', 10, 48, t.clay);
}

function drawGrasp(ctx, w, h, t, local, mode, now) {
  const f = sideFrame(w, h);
  drawGround(ctx, t, f, w);
  const top = TABLE_H + CUBE;
  const down = phase(local, 0.08, 0.3);
  const close = phase(local, 0.3, 0.42);
  const lift = phase(local, 0.45, 0.62);
  const hover = top + 60;
  const z = lerp(lerp(hover, TABLE_H + CUBE * 0.1, down), TABLE_H + CUBE * 0.1 + 50, lift);
  const holding = close > 0.5;
  drawSideTable(ctx, t, f, holding ? [] : [[CUBE_X, 0]]);
  drawSideRobot(ctx, t, f, DOCKED, { x: CUBE_X, z }, { open: 1 - close, cube: holding });
  if (lift > 0) bracket(ctx, t, f, CUBE_X + 40, CUBE_X + 40, 0, '', t.ink3);
  if (lift > 0.2) {
    ctx.strokeStyle = t.ink3;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(f.px(CUBE_X + 30), f.pz(TABLE_H));
    ctx.lineTo(f.px(CUBE_X + 30), f.pz(TABLE_H + 50 * lift));
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, t, `${Math.round(50 * lift)} mm`, f.px(CUBE_X + 36), f.pz(TABLE_H + 25 * lift) + 4, t.ink2);
  }
  // Gripper readback panel.
  let value = 100;
  let state = 'open';
  if (close > 0) {
    value = Math.round(lerp(100, 52, close));
    state = 'closing';
  }
  if (close >= 1) {
    value = Math.round(52 + Math.sin(now / 90) * 13);
    state = 'settling 39–65 · not read yet';
  }
  if (local > 0.76) {
    value = 37;
    state = '37 → holding a cube';
  }
  label(ctx, t, 'MoveIt 2 · top-down grasp', 10, 16, t.ink2);
  label(ctx, t, `gripper readback ${value}`, 10, 32, local > 0.76 ? t.clay : t.ink2);
  label(ctx, t, state, 10, 48, local > 0.76 ? t.clay : t.ink3);
  label(ctx, t, '0 = closed on air', 10, 64, t.ink3);
}

function drawPlace(ctx, w, h, t, local, mode) {
  const f = sideFrame(w, h);
  drawGround(ctx, t, f, w);
  const level = 2;
  const target = TABLE_H + level * CUBE + CUBE * 0.1;
  const reach = phase(local, 0.04, 0.22);
  const lower = phase(local, 0.4, 0.6);
  const open = phase(local, 0.68, 0.78);
  const back = phase(local, 0.82, 0.96);
  const hoverZ = target + 45;
  const fold = FOLD(DOCKED);
  let gx = lerp(fold.x, CUBE_X, reach);
  let gz = lerp(fold.z, hoverZ, reach);
  gz = lerp(gz, target, lower);
  gx = lerp(gx, fold.x, back);
  gz = lerp(gz, fold.z, back);
  const released = open > 0.5;
  const stack = [
    [CUBE_X, 0],
    [CUBE_X, 1],
  ];
  if (released) stack.push([CUBE_X, 2]);
  drawSideTable(ctx, t, f, stack);
  drawSideRobot(ctx, t, f, DOCKED, { x: gx, z: gz }, { open, cube: !released });
  if (mode === 0 && reach >= 1) {
    // Alignment check above the stack.
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = t.clay;
    ctx.beginPath();
    ctx.moveTo(f.px(CUBE_X), f.pz(hoverZ + 10));
    ctx.lineTo(f.px(CUBE_X), f.pz(TABLE_H));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  label(ctx, t, `cube ${level + 1} of 3 · stack ${released ? 3 : 2} high`, 10, 16, t.ink2);
  label(ctx, t, ['hover: check alignment', 'lower onto the stack', 'open, then fold back'][mode], 10, 32, t.clay);
  label(ctx, t, `table ${TABLE_H} mm · cube ${CUBE} mm`, 10, 48, t.ink3);
}

export default function MissionTour() {
  const de = useGerman();
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const barRef = useRef(null);
  const control = useRef({ step: 0, start: null, paused: false, pausedAt: 0, hover: false, holding: false });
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

      const { ctx, width, height } = sizeCanvas(canvas);
      ctx.clearRect(0, 0, width, height);
      const draw = [drawDrive, drawSquare, drawFind, drawDock, drawGrasp, drawCarry, drawPlace][c.step];
      draw(ctx, width, height, t, local, m, now);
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
        <span className={styles.appName}>
          {de ? 'Eine Mission, Stufe für Stufe · ROS 2 Humble' : 'One mission, stage by stage · ROS 2 Humble'}
        </span>
      </div>
      <div className={styles.tabs} role="group" aria-label={de ? 'Stufen der Pipeline' : 'Pipeline stages'}>
        {STEPS.map((s, i) => (
          <button
            key={s.tab}
            type="button"
            className={step === i ? `${styles.tab} ${styles.tabOn}` : styles.tab}
            aria-pressed={step === i}
            onClick={() => goTo(i)}
          >
            {i + 1} {de ? s.tabDe : s.tab}
          </button>
        ))}
      </div>
      <div className={styles.progress} aria-hidden="true">
        <i ref={barRef} />
      </div>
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
        <button type="button" onClick={() => goTo(control.current.step - 1)} aria-label={de ? 'Vorherige Stufe' : 'Previous stage'}>
          ←
        </button>
        <button type="button" onClick={togglePause} aria-label={paused ? (de ? 'Abspielen' : 'Play') : 'Pause'}>
          {paused ? '▶' : '❚❚'}
        </button>
        <button type="button" onClick={() => goTo(control.current.step + 1)} aria-label={de ? 'Nächste Stufe' : 'Next stage'}>
          →
        </button>
        <figcaption className={styles.caption}>
          {de
            ? 'Die sieben Stufen meiner Pipeline, eine nach der anderen. Schematisch im Browser nachgezeichnet; Wege und Zeiten sind nicht aufgezeichnet, die Zahlen stammen aus der Arbeit.'
            : 'The seven stages of my pipeline, one after another. A schematic redrawn in the browser; paths and timings are not recorded, the numbers are from the thesis.'}
        </figcaption>
      </div>
    </figure>
  );
}
