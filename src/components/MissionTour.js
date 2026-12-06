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

// ---------------------------------------------------------------- helpers
// Colours of the real lab: cardboard boxes with white grid paper as tables,
// a dark tracked base and a white arm.
const C = {
  card: '#7d5f40',
  cardEdge: '#5e4630',
  paper: '#e9e6df',
  grid: 'rgba(0, 0, 0, 0.1)',
  track: '#1c1b19',
  wheel: '#3a3835',
  body: '#2f2d2a',
  arm: '#e8e5de',
  joint: '#9b978f',
  screen: '#1f3347',
  cubeLight: '#86b6ee',
  cubeDark: '#2f6bb3',
  amcl: 'rgba(90, 192, 138, 0.8)',
};

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

// Status panel in the top-left corner, or the bottom-left corner of a view of
// height bottom; rows are [text, colour] or false.
function hud(ctx, t, rows, bottom) {
  const shown = rows.filter(Boolean);
  ctx.font = `500 10px ${t.mono}`;
  const width = Math.max(...shown.map(([text]) => ctx.measureText(text).width)) + 18;
  const height = shown.length * 15 + 9;
  const y = bottom ? bottom - height - 6 : 6;
  ctx.fillStyle = 'rgba(18, 17, 16, 0.82)';
  rrect(ctx, 6, y, width, height, 6);
  ctx.fill();
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 1;
  ctx.stroke();
  shown.forEach(([text, colour], k) => label(ctx, t, text, 15, y + 15 + k * 15, colour));
}

function cubeAt(ctx, x, y, size) {
  ctx.fillStyle = C.cubeDark;
  ctx.fillRect(x - size / 2, y - size / 2, size, size);
  ctx.fillStyle = '#4a8fe0';
  ctx.fillRect(x - size / 2 + 1, y - size / 2 + 1, size - 2, size - 2);
  ctx.fillStyle = C.cubeLight;
  ctx.fillRect(x - size / 2 + 1, y - size / 2 + 1, size - 2, Math.max(1.5, size * 0.22));
}

// ---------------------------------------------------------------- top view
// World in metres: x to the right, y up. Pick table A on the left, place
// table B on the right, the robot starts between them.
const TABLE_A = { x: 0.75, y: 1.62, w: 0.7, h: 0.42 };
const TABLE_B = { x: 2.45, y: 1.62, w: 0.7, h: 0.42 };
const STATION_A = { x: 0.75, y: 0.98 };
const STATION_B = { x: 2.45, y: 1.2 };
const START = { x: 1.6, y: 0.3 };
const CUBE_A = { x: 0.82, y: 1.5 };
// What the view shows: the whole lab, or close in on the pick table.
const FULL = { x0: 0.2, y0: 0.08, x1: 3.0, y1: 1.9 };
const NEAR_A = { x0: 0.25, y0: 0.66, x1: 1.35, y1: 1.88 };

function topFrame(w, h, r) {
  const s = Math.min((w - 16) / (r.x1 - r.x0), (h - 16) / (r.y1 - r.y0));
  const ox = (w - (r.x1 - r.x0) * s) / 2 - r.x0 * s;
  const oy = (h - (r.y1 - r.y0) * s) / 2 + r.y1 * s;
  return { s, px: (x) => ox + x * s, py: (y) => oy - y * s };
}

function drawFloor(ctx, w, h) {
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
    ctx.stroke();
  }
}

function drawTable(ctx, t, f, table, name, cubes, tag) {
  const x = f.px(table.x - table.w / 2);
  const y = f.py(table.y + table.h / 2);
  const w = table.w * f.s;
  const h = table.h * f.s;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  rrect(ctx, x + 4, y + 5, w, h, 3);
  ctx.fill();
  ctx.fillStyle = C.card;
  rrect(ctx, x, y, w, h, 3);
  ctx.fill();
  const m = Math.max(3, 0.025 * f.s);
  ctx.fillStyle = C.paper;
  ctx.fillRect(x + m, y + m, w - 2 * m, h - 2 * m);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  const step = Math.max(6, 0.05 * f.s);
  for (let gx = x + m + step; gx < x + w - m; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, y + m);
    ctx.lineTo(gx, y + h - m);
    ctx.stroke();
  }
  for (let gy = y + m + step; gy < y + h - m; gy += step) {
    ctx.beginPath();
    ctx.moveTo(x + m, gy);
    ctx.lineTo(x + w - m, gy);
    ctx.stroke();
  }
  label(ctx, t, name, x + m + 5, y + m + 13, C.cardEdge);
  // Cubes drawn twice their size so they stay visible at this scale.
  const size = Math.max(8, 0.05 * f.s);
  cubes.forEach(([cx, cy]) => cubeAt(ctx, f.px(cx), f.py(cy), size));
  if (tag) {
    // AprilTag on the table front.
    const tsize = Math.max(12, 0.1 * f.s);
    const tx = f.px(table.x) - tsize / 2;
    const ty = f.py(table.y - table.h / 2) - tsize / 2;
    ctx.fillStyle = '#f4f2ec';
    ctx.fillRect(tx, ty, tsize, tsize);
    ctx.fillStyle = '#1b1a18';
    ctx.fillRect(tx + 1.5, ty + 1.5, tsize - 3, tsize - 3);
    ctx.fillStyle = '#f4f2ec';
    const q = (tsize - 3) / 5;
    [
      [1, 1],
      [3, 1],
      [2, 2],
      [1, 3],
      [3, 3],
      [2, 1],
    ].forEach(([a, b]) => ctx.fillRect(tx + 1.5 + a * q, ty + 1.5 + b * q, q, q));
  }
}

// The LIMO seen from above. heading in radians, 0 = facing +x.
// opts: reach 0..1 (arm folded back .. stretched forward), cube, tread (m driven).
function drawRobot(ctx, t, f, x, y, heading, opts = {}) {
  const s = f.s;
  const L = 0.32 * s;
  const W = 0.25 * s;
  const tw = 0.055 * s;
  ctx.save();
  ctx.translate(f.px(x), f.py(y));
  ctx.rotate(-heading);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  rrect(ctx, -L / 2 + 3, -W / 2 + 4, L, W, 6);
  ctx.fill();
  // Tracks with tread marks that move with the distance driven.
  const pitch = Math.max(4, 0.028 * s);
  const shift = (((opts.tread || 0) * s) % pitch + pitch) % pitch;
  [-W / 2, W / 2 - tw].forEach((ty) => {
    ctx.fillStyle = C.track;
    rrect(ctx, -L / 2, ty, L, tw, tw / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(236, 233, 226, 0.16)';
    ctx.lineWidth = 1;
    for (let k = -L / 2 + 3 + shift; k < L / 2 - 3; k += pitch) {
      ctx.beginPath();
      ctx.moveTo(k, ty + 2);
      ctx.lineTo(k, ty + tw - 2);
      ctx.stroke();
    }
  });
  // Body.
  ctx.fillStyle = C.body;
  ctx.strokeStyle = t.clay;
  ctx.lineWidth = 1.2;
  rrect(ctx, -L / 2 + 0.012 * s, -W / 2 + tw - 1, L - 0.024 * s, W - 2 * tw + 2, 4);
  ctx.fill();
  ctx.stroke();
  // Screen at the back, lidar and camera at the front.
  ctx.fillStyle = C.screen;
  ctx.fillRect(-L / 2 + 0.03 * s, -0.045 * s, 0.03 * s, 0.09 * s);
  ctx.fillStyle = '#151413';
  circle(ctx, L / 2 - 0.055 * s, 0, 0.026 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#6a6761';
  ctx.fillRect(L / 2 - 0.02 * s, -0.04 * s, 0.016 * s, 0.08 * s);
  // Arm: base disc, one link, gripper end.
  const reach = opts.reach ?? 0;
  const baseX = -0.02 * s;
  const tip = lerp(-0.075 * s, L * 0.85, reach);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = Math.max(5, 0.04 * s) + 2;
  ctx.beginPath();
  ctx.moveTo(baseX, 0);
  ctx.lineTo(tip, 0);
  ctx.stroke();
  ctx.strokeStyle = C.arm;
  ctx.lineWidth = Math.max(5, 0.04 * s);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = C.arm;
  circle(ctx, baseX, 0, 0.038 * s);
  ctx.fill();
  ctx.strokeStyle = C.joint;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = C.joint;
  circle(ctx, tip, 0, Math.max(2.5, 0.016 * s));
  ctx.fill();
  if (opts.cube) cubeAt(ctx, tip, 0, Math.max(8, 0.05 * s));
  // Heading arrow.
  ctx.fillStyle = t.clay;
  ctx.beginPath();
  ctx.moveTo(L / 2 + 9, 0);
  ctx.lineTo(L / 2 + 3, -4);
  ctx.lineTo(L / 2 + 3, 4);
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

// Planned path: dashed ahead of the robot, solid where it has already driven.
function plannedPath(ctx, f, pts, upTo, colour) {
  const cut = Math.round(upTo * (pts.length - 1));
  const run = (from, to) => {
    ctx.beginPath();
    pts.slice(from, to + 1).forEach((p, k) => (k ? ctx.lineTo(f.px(p.x), f.py(p.y)) : ctx.moveTo(f.px(p.x), f.py(p.y))));
    ctx.stroke();
  };
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 5]);
  run(cut, pts.length - 1);
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 3;
  run(0, cut);
  ctx.globalAlpha = 1;
}

function goalMarker(ctx, t, f, p, heading) {
  ctx.strokeStyle = t.ink3;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  circle(ctx, f.px(p.x), f.py(p.y), 11);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(f.px(p.x), f.py(p.y));
  ctx.lineTo(f.px(p.x) + Math.cos(heading) * 26, f.py(p.y) - Math.sin(heading) * 26);
  ctx.stroke();
}

// AMCL particle cloud around the robot; it tightens as localisation settles.
function particles(ctx, f, p, spread) {
  ctx.fillStyle = C.amcl;
  for (let k = 0; k < 36; k += 1) {
    const a = k * 2.399;
    const r = spread * (0.25 + ((k * 37) % 10) / 13);
    ctx.fillRect(f.px(p.x + Math.cos(a) * r) - 1, f.py(p.y + Math.sin(a) * r) - 1, 2, 2);
  }
}

const UP = Math.PI / 2;
const OFF = (13 * Math.PI) / 180;
const A_CUBES = [
  [0.68, 1.5],
  [CUBE_A.x, CUBE_A.y],
  [0.96, 1.5],
];

function drawScene(ctx, t, f, w, h, aCubes, bCubes) {
  drawFloor(ctx, w, h);
  drawTable(ctx, t, f, TABLE_A, 'A · pick', aCubes, false);
  drawTable(ctx, t, f, TABLE_B, 'B · place', bCubes, true);
}

function drawDrive(ctx, w, h, t, local) {
  const f = topFrame(w, h, FULL);
  drawScene(ctx, t, f, w, h, A_CUBES, []);
  const c1 = { x: 1.5, y: 0.75 };
  const c2 = { x: 0.95, y: 0.6 };
  const end = { x: STATION_A.x + 0.04, y: STATION_A.y - 0.03 };
  const path = [];
  for (let k = 0; k <= 60; k += 1) path.push(bezier(START, c1, c2, end, k / 60));
  const v = phase(local, 0.05, 0.75);
  plannedPath(ctx, f, path, v, t.clay);
  goalMarker(ctx, t, f, STATION_A, UP);
  const p = bezier(START, c1, c2, end, v);
  const q = bezier(START, c1, c2, end, Math.min(1, v + 0.01));
  const tangent = Math.atan2(q.y - p.y, q.x - p.x);
  const heading = v < 0.99 ? lerp(tangent, UP + OFF, phase(v, 0.7, 1)) : UP + OFF;
  particles(ctx, f, p, lerp(0.3, 0.2, v));
  drawRobot(ctx, t, f, p.x, p.y, v < 0.01 ? UP : heading, { tread: v * 1.6 });
  hud(ctx, t, [
    ['Nav2 · AMCL localisation', t.ink2],
    [`path ${Math.round(v * 100)} %`, t.ink3],
    local > 0.78 && ['waypoint reached', t.ink2],
    local > 0.78 && ['heading > 10° off', t.clay],
  ], h);
}

function drawSquare(ctx, w, h, t, local, mode) {
  const f = topFrame(w, h, NEAR_A);
  drawScene(ctx, t, f, w, h, A_CUBES, []);
  goalMarker(ctx, t, f, STATION_A, UP);
  const turn = phase(local, 0.05, 0.3);
  const shift = phase(local, 0.38, 0.62);
  const square = phase(local, 0.72, 0.92);
  const heading = UP + OFF * (1 - turn) + (turn >= 1 ? (1 - square) * 0.05 : 0);
  const x = lerp(STATION_A.x + 0.04, CUBE_A.x, shift);
  const y = STATION_A.y - 0.03;
  // Centre line from the robot to the cube.
  if (mode >= 1) {
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = '#4a8fe0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(f.px(x), f.py(y));
    ctx.lineTo(f.px(x), f.py(CUBE_A.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Laser rays to the table edge and the line fitted through the hits.
  if (mode === 2) {
    const edge = TABLE_A.y - TABLE_A.h / 2;
    const lidar = { x: x + Math.cos(heading) * 0.105, y: y + Math.sin(heading) * 0.105 };
    ctx.strokeStyle = 'rgba(224, 90, 90, 0.22)';
    ctx.lineWidth = 1;
    for (let k = -7; k <= 7; k += 1) {
      const ex = x + k * 0.04;
      ctx.beginPath();
      ctx.moveTo(f.px(lidar.x), f.py(lidar.y));
      ctx.lineTo(f.px(ex), f.py(edge));
      ctx.stroke();
    }
    ctx.fillStyle = t.laser;
    for (let k = -7; k <= 7; k += 1) {
      circle(ctx, f.px(x + k * 0.04), f.py(edge) + Math.sin(k * 7.3) * 1.5, 2);
      ctx.fill();
    }
    ctx.strokeStyle = t.laser;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(f.px(x - 0.34), f.py(edge));
    ctx.lineTo(f.px(x + 0.34), f.py(edge));
    ctx.stroke();
  }
  drawRobot(ctx, t, f, x, y, heading, { tread: shift * 0.07 });
  const err = ((heading - UP) * 180) / Math.PI;
  hud(ctx, t, [
    [`heading error ${err.toFixed(1)}°`, mode === 2 && square >= 1 ? t.clay : t.ink2],
    [['turn to station heading', 'centre on the cube', 'square to the edge (laser)'][mode], t.ink3],
  ], h);
}

function drawFind(ctx, w, h, t, local, mode) {
  const f = topFrame(w, h, NEAR_A);
  drawScene(ctx, t, f, w, h, A_CUBES, []);
  const near = phase(local, 0.42, 0.6);
  const y = lerp(STATION_A.y - 0.03, 1.2, near);
  const x = CUBE_A.x;
  // Camera field of view, fading out past its range.
  const range = 0.6;
  const cam = { x, y: y + 0.16 };
  const g = ctx.createLinearGradient(0, f.py(cam.y), 0, f.py(cam.y + range));
  g.addColorStop(0, 'rgba(217, 122, 74, 0.22)');
  g.addColorStop(1, 'rgba(217, 122, 74, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(f.px(cam.x), f.py(cam.y));
  ctx.lineTo(f.px(cam.x - 0.33), f.py(cam.y + range));
  ctx.lineTo(f.px(cam.x + 0.33), f.py(cam.y + range));
  ctx.closePath();
  ctx.fill();
  drawRobot(ctx, t, f, x, y, UP, { tread: near * 0.2 });
  // Reading with its uncertainty: large from far, small from close.
  const show = mode === 0 ? local > 0.15 : local > 0.68;
  if (show) {
    const r = mode === 0 ? 0.07 : 0.02;
    const offset = mode === 0 ? 0.035 : 0.004;
    const cx = f.px(CUBE_A.x + offset);
    const cy = f.py(CUBE_A.y - offset);
    ctx.strokeStyle = t.clay;
    ctx.lineWidth = 1.4;
    circle(ctx, cx, cy, Math.max(5, r * f.s));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx + 5, cy);
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx, cy + 5);
    ctx.stroke();
  }
  // Inset: what the HSV filter keeps.
  const size = Math.min(88, w * 0.2);
  const ix = w - size - 10;
  const iy = h - size - 24;
  ctx.fillStyle = '#121110';
  rrect(ctx, ix - 4, iy - 4, size + 8, size + 26, 6);
  ctx.fill();
  ctx.strokeStyle = t.line;
  ctx.stroke();
  const cells = 12;
  const blob = mode === 0 ? 1.4 : 3.2;
  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const d = Math.hypot(c - 5.5, r - 6);
      ctx.fillStyle = d < blob ? '#4a8fe0' : 'rgba(236, 233, 226, 0.04)';
      ctx.fillRect(ix + (c * size) / cells, iy + (r * size) / cells, size / cells - 1, size / cells - 1);
    }
  }
  label(ctx, t, 'HSV mask', ix, iy + size + 14, t.ink3);
  hud(ctx, t, [
    ['HSV + depth → cube pose', t.ink2],
    [mode === 0 ? 'far: only to drive closer' : 'close: sets the grasp · latched', mode === 1 && local > 0.7 ? t.clay : t.ink3],
  ], h);
}

function drawCarry(ctx, w, h, t, local, mode) {
  const f = topFrame(w, h, FULL);
  const aLeft = A_CUBES.filter((_, k) => k !== 1);
  drawScene(ctx, t, f, w, h, aLeft, []);
  const from = { x: CUBE_A.x, y: 1.2 };
  const c1 = { x: CUBE_A.x + 0.1, y: 0.5 };
  const c2 = { x: STATION_B.x - 0.1, y: 0.5 };
  const path = [];
  for (let k = 0; k <= 60; k += 1) path.push(bezier(from, c1, c2, STATION_B, k / 60));
  const v = phase(local, 0.05, 0.62);
  plannedPath(ctx, f, path, v, t.clay);
  const p = bezier(from, c1, c2, STATION_B, v);
  const q = bezier(from, c1, c2, STATION_B, Math.min(1, v + 0.01));
  const heading = v < 0.99 ? Math.atan2(q.y - p.y, q.x - p.x) : UP;
  if (mode === 1) {
    // Tag frame and the dock pose it gives.
    const tx = f.px(TABLE_B.x);
    const ty = f.py(TABLE_B.y - TABLE_B.h / 2);
    const a = phase(local, 0.66, 0.8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = t.laser;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 30 * a, ty);
    ctx.stroke();
    ctx.strokeStyle = '#5ac08a';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx, ty + 30 * a);
    ctx.stroke();
    if (a >= 1) {
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = t.clay;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(f.px(STATION_B.x), f.py(STATION_B.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawRobot(ctx, t, f, p.x, p.y, v < 0.01 ? -UP : lerp(heading, UP, phase(v, 0.85, 1)), { cube: true, tread: v * 2.2 });
  hud(ctx, t, [
    ['arm folded · carrying cube', t.ink2],
    mode === 1 && ['AprilTag → dock pose', local > 0.8 ? t.clay : t.ink3],
  ], h);
}

// ---------------------------------------------------------------- side view
// Millimetres: x forward, z up. The front of the place or pick box is x = 0.
const SIDE = { x0: -600, x1: 250, z1: 440 };
const BOX_W = 220;

function sideFrame(w, h) {
  const s = Math.min((w - 16) / (SIDE.x1 - SIDE.x0), (h - 34) / SIDE.z1);
  const ox = (w - (SIDE.x1 - SIDE.x0) * s) / 2 - SIDE.x0 * s;
  const oy = h - 22;
  return { s, px: (x) => ox + x * s, pz: (z) => oy - z * s };
}

function drawGround(ctx, t, f, w, h) {
  drawFloor(ctx, w, f.pz(0));
  ctx.fillStyle = 'rgba(236, 233, 226, 0.035)';
  ctx.fillRect(0, f.pz(0), w, h - f.pz(0));
  ctx.strokeStyle = 'rgba(236, 233, 226, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, f.pz(0) + 0.5);
  ctx.lineTo(w, f.pz(0) + 0.5);
  ctx.stroke();
}

function drawSideTable(ctx, t, f, cubes) {
  const x = f.px(0);
  const y = f.pz(TABLE_H);
  const w = BOX_W * f.s;
  const h = TABLE_H * f.s;
  ctx.fillStyle = C.card;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = C.cardEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(x, y + h * 0.42, w, Math.max(3, 8 * f.s));
  const paper = Math.max(2, 3 * f.s);
  ctx.fillStyle = C.paper;
  ctx.fillRect(x - 1, y - paper, w + 2, paper);
  label(ctx, t, `${TABLE_H} mm`, x + w - 6, y + 14, 'rgba(0, 0, 0, 0.45)', 'right');
  const size = CUBE * f.s;
  cubes.forEach(([cx, level]) => cubeAt(ctx, f.px(cx), f.pz(TABLE_H + level * CUBE + CUBE / 2), size - 1));
}

const SHOULDER = { x: -95, z: 196 };
const LINK = 150;
const GRIP = 70;

// LIMO from the side with the arm; the gripper points straight down with
// its fingertips at grip. bumper is the front of the base.
function drawSideRobot(ctx, t, f, bumper, grip, opts = {}) {
  const s = f.s;
  const back = bumper - 320;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(f.px(bumper - 160), f.pz(0) + 2, 175 * s, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Track loop and wheels; the spokes turn with the distance driven.
  ctx.fillStyle = C.track;
  rrect(ctx, f.px(back), f.pz(66), 320 * s, 66 * s, 33 * s);
  ctx.fill();
  const turn = (opts.tread || 0) / 26;
  [back + 36, back + 124, bumper - 124, bumper - 36].forEach((wx) => {
    const cx = f.px(wx);
    const cy = f.pz(33);
    ctx.fillStyle = C.wheel;
    circle(ctx, cx, cy, 24 * s);
    ctx.fill();
    ctx.strokeStyle = '#5a5751';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k < 3; k += 1) {
      const a = turn + (k * Math.PI) / 3;
      ctx.moveTo(cx - Math.cos(a) * 18 * s, cy - Math.sin(a) * 18 * s);
      ctx.lineTo(cx + Math.cos(a) * 18 * s, cy + Math.sin(a) * 18 * s);
    }
    ctx.stroke();
  });
  // Body, lidar window and camera at the front, screen at the back.
  ctx.fillStyle = C.body;
  ctx.strokeStyle = t.clay;
  ctx.lineWidth = 1.2;
  rrect(ctx, f.px(back + 10), f.pz(134), 300 * s, 70 * s, 6 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#151413';
  rrect(ctx, f.px(bumper - 16), f.pz(108), 12 * s, 20 * s, 2);
  ctx.fill();
  ctx.fillStyle = '#6a6761';
  rrect(ctx, f.px(bumper - 34), f.pz(158), 28 * s, 24 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = '#111';
  circle(ctx, f.px(bumper - 8), f.pz(146), 4 * s);
  ctx.fill();
  ctx.save();
  ctx.translate(f.px(back + 34), f.pz(134));
  ctx.rotate(-0.25);
  ctx.fillStyle = C.screen;
  ctx.strokeStyle = '#4a6a8a';
  ctx.lineWidth = 1;
  rrect(ctx, -6 * s, -66 * s, 12 * s, 66 * s, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // Arm: column, two links with round joints, wrist and gripper.
  const sh = { x: bumper + SHOULDER.x, z: SHOULDER.z };
  ctx.fillStyle = C.arm;
  rrect(ctx, f.px(sh.x - 24), f.pz(sh.z + 4), 48 * s, (sh.z + 4 - 134) * s, 6 * s);
  ctx.fill();
  ctx.strokeStyle = C.joint;
  ctx.lineWidth = 1;
  ctx.stroke();
  const wrist = { x: grip.x, z: grip.z + GRIP };
  const dx = wrist.x - sh.x;
  const dz = wrist.z - sh.z;
  const d = Math.min(Math.hypot(dx, dz), LINK * 2 - 0.01);
  const base0 = Math.atan2(dz, dx);
  const bend = Math.acos(d / (2 * LINK));
  const elbow = { x: sh.x + Math.cos(base0 + bend) * LINK, z: sh.z + Math.sin(base0 + bend) * LINK };
  const wr = { x: elbow.x + Math.cos(base0 - bend) * LINK, z: elbow.z + Math.sin(base0 - bend) * LINK };
  ctx.lineCap = 'round';
  [
    [sh, elbow, 28],
    [elbow, wr, 23],
  ].forEach(([a, b, width]) => {
    ctx.beginPath();
    ctx.moveTo(f.px(a.x), f.pz(a.z));
    ctx.lineTo(f.px(b.x), f.pz(b.z));
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = width * s + 3;
    ctx.stroke();
    ctx.strokeStyle = C.arm;
    ctx.lineWidth = width * s;
    ctx.stroke();
  });
  ctx.lineCap = 'butt';
  [sh, elbow, wr].forEach((j) => {
    ctx.fillStyle = C.arm;
    circle(ctx, f.px(j.x), f.pz(j.z), 17 * s);
    ctx.fill();
    ctx.strokeStyle = C.joint;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#c9c5bd';
    circle(ctx, f.px(j.x), f.pz(j.z), 6 * s);
    ctx.fill();
  });
  // Gripper housing and two fingers.
  const housingBottom = wr.z - GRIP + 22;
  ctx.fillStyle = '#3a3835';
  rrect(ctx, f.px(wr.x - 20), f.pz(wr.z - 12), 40 * s, (wr.z - 12 - housingBottom) * s, 3 * s);
  ctx.fill();
  const open = opts.open ?? 1;
  const gap = CUBE / 2 + 1 + open * 12;
  ctx.fillStyle = '#d0ccc4';
  [-1, 1].forEach((side) => {
    const fx = side > 0 ? wr.x + gap : wr.x - gap - 6;
    rrect(ctx, f.px(fx), f.pz(housingBottom), 6 * s, (housingBottom - (wr.z - GRIP - CUBE * 0.1)) * s, 1.5);
    ctx.fill();
  });
  if (opts.cube) cubeAt(ctx, f.px(wr.x), f.pz(wr.z - GRIP + CUBE * 0.4), CUBE * s - 1);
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
  if (!text) return;
  // Right-align the text to the bracket end when it would run off the canvas.
  ctx.font = `500 10px ${t.mono}`;
  const left = f.px(Math.min(x0, x1)) + 2;
  if (left + ctx.measureText(text).width > ctx.canvas.clientWidth - 4) {
    label(ctx, t, text, Math.min(f.px(Math.max(x0, x1)), ctx.canvas.clientWidth - 4), f.pz(z) - 7, colour, 'right');
  } else {
    label(ctx, t, text, left, f.pz(z) - 7, colour);
  }
}

const CUBE_X = 110;
const DOCKED = -18;
const FOLD = (bumper) => ({ x: bumper - 60, z: 260 });

function drawDock(ctx, w, h, t, local) {
  const f = sideFrame(w, h);
  drawGround(ctx, t, f, w, h);
  drawSideTable(ctx, t, f, [[CUBE_X, 0]]);
  const bumper = lerp(-300, DOCKED, phase(local, 0.08, 0.7));
  const cam = bumper - 8;
  // Camera blind zone: closer than 0.30 m from the camera.
  ctx.fillStyle = 'rgba(224, 90, 90, 0.07)';
  ctx.fillRect(f.px(cam), f.pz(422), 300 * f.s, 422 * f.s);
  const sees = CUBE_X - cam > 300;
  bracket(ctx, t, f, cam, cam + 300, 418, 'camera blind < 0.30 m', t.laser);
  bracket(ctx, t, f, bumper, bumper + 240, 358, 'arm reach ≈ 0.24 m', t.ink2);
  // Laser rays to the box front and the bumper guard zone.
  ctx.strokeStyle = 'rgba(224, 90, 90, 0.5)';
  ctx.lineWidth = 0.8;
  for (let k = 0; k < 5; k += 1) {
    ctx.beginPath();
    ctx.moveTo(f.px(bumper - 4), f.pz(98));
    ctx.lineTo(f.px(0), f.pz(70 + k * 14));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(217, 122, 74, 0.22)';
  ctx.fillRect(f.px(bumper), f.pz(118), 72 * f.s, 40 * f.s);
  label(ctx, t, 'guard 72 mm', f.px(bumper) + 2, f.pz(78) + 12, t.clay);
  drawSideRobot(ctx, t, f, bumper, FOLD(bumper), { open: 1, tread: bumper + 300 });
  hud(ctx, t, [
    [sees ? 'camera: cube in view' : 'camera: out of range · odometry only', sees ? t.ink2 : t.clay],
    [`odom ${((bumper + 300) / 1000).toFixed(3)} m`, t.ink3],
    local > 0.72 && ['stopped', t.clay],
  ]);
}

function drawGrasp(ctx, w, h, t, local, mode, now) {
  const f = sideFrame(w, h);
  drawGround(ctx, t, f, w, h);
  const top = TABLE_H + CUBE;
  const down = phase(local, 0.08, 0.3);
  const close = phase(local, 0.3, 0.42);
  const lift = phase(local, 0.45, 0.62);
  const hover = top + 60;
  const z = lerp(lerp(hover, TABLE_H + CUBE * 0.1, down), TABLE_H + CUBE * 0.1 + 50, lift);
  const holding = close > 0.5;
  drawSideTable(ctx, t, f, holding ? [] : [[CUBE_X, 0]]);
  drawSideRobot(ctx, t, f, DOCKED, { x: CUBE_X, z }, { open: 1 - close, cube: holding });
  if (lift > 0.2) {
    const x = CUBE_X + 40;
    ctx.strokeStyle = t.ink2;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(f.px(x), f.pz(TABLE_H));
    ctx.lineTo(f.px(x), f.pz(TABLE_H + 50 * lift));
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, t, `${Math.round(50 * lift)} mm`, f.px(x) + 6, f.pz(TABLE_H + 25 * lift) + 4, t.ink2);
  }
  // Gripper readback.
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
  hud(ctx, t, [
    ['MoveIt 2 · top-down grasp', t.ink2],
    [`gripper readback ${value}`, local > 0.76 ? t.clay : t.ink2],
    [state, local > 0.76 ? t.clay : t.ink3],
    ['0 = closed on air', t.ink3],
  ]);
}

function drawPlace(ctx, w, h, t, local, mode) {
  const f = sideFrame(w, h);
  drawGround(ctx, t, f, w, h);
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
  if (mode === 0 && reach >= 1) {
    // Alignment check above the stack.
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = t.clay;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(f.px(CUBE_X), f.pz(hoverZ - 4));
    ctx.lineTo(f.px(CUBE_X), f.pz(TABLE_H + 2 * CUBE));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawSideTable(ctx, t, f, stack);
  drawSideRobot(ctx, t, f, DOCKED, { x: gx, z: gz }, { open, cube: !released });
  hud(ctx, t, [
    [`cube ${level + 1} of 3 · stack ${released ? 3 : 2} high`, t.ink2],
    [['hover: check alignment', 'lower onto the stack', 'open, then fold back'][mode], t.clay],
    [`table ${TABLE_H} mm · cube ${CUBE} mm`, t.ink3],
  ]);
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
