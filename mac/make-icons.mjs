#!/usr/bin/env node
// Makes the seven account icons, plus the Claude Rainbow app icon, from
// the icon of the Claude app installed on this Mac.
//
//   node make-icons.mjs <base.png | -> <output folder>
//
// Each colour is the same icon with its hue turned to that colour; white
// parts stay white. With "-" (no base icon could be read) it draws plain
// coloured tiles instead.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import pngjs from "pngjs";

const { PNG } = pngjs;

// colour: target hue in degrees, then brightness and saturation scales that
// keep the white mark readable on lighter hues. Orange is Claude's own icon.
const TARGETS = {
  red: [356, 1.0, 1.0],
  orange: null,
  yellow: [44, 0.9, 1.05],
  green: [138, 0.8, 1.0],
  blue: [212, 1.0, 1.0],
  indigo: [244, 0.86, 1.0],
  violet: [283, 0.98, 1.0],
};
const HEX = {
  red: "#db4f59", orange: "#db714f", yellow: "#c5a141", green: "#3faf5f",
  blue: "#4f91db", indigo: "#4c44bc", violet: "#b24ed7",
};

const [, , basePath, outDir] = process.argv;
if (!basePath || !outDir) {
  console.error("usage: make-icons.mjs <base.png|-> <output folder>");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

// ---- colour maths, in the same 0-255 HSV space as the icons were tuned in
function rgbToHsv(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
    if (h < 0) h += 1;
  }
  return [h * 255, max ? (d / max) * 255 : 0, max];
}

function hsvToRgb(h, s, v) {
  h = (((h / 255) % 1) + 1) % 1; s /= 255;
  const i = Math.floor(h * 6), f = h * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
}

const clamp = (x) => Math.max(0, Math.min(255, Math.round(x)));
const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function save(png, name) {
  writeFileSync(path.join(outDir, `${name}.png`), PNG.sync.write(png));
}

// ---- recolour the real icon
function fromBase(base) {
  const { width, height, data } = base;
  // The icon's own hue: circular mean over its coloured, opaque pixels.
  let sx = 0, sy = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 250) continue;
    const [h, s] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    if (s <= 40) continue;
    const a = (h / 255) * 2 * Math.PI;
    sx += Math.cos(a); sy += Math.sin(a); n++;
  }
  if (n < 100) return false;
  const baseDeg = ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360;

  for (const [name, target] of Object.entries(TARGETS)) {
    const out = new PNG({ width, height });
    data.copy(out.data);
    if (target) {
      const [deg, vScale, sScale] = target;
      const shift = ((deg - baseDeg) / 360) * 256;
      const d = out.data;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        let [h, s, v] = rgbToHsv(d[i], d[i + 1], d[i + 2]);
        const coloured = s > 40;
        h = (h + shift + 256) % 256;
        if (coloured) { v = Math.min(255, v * vScale); s = Math.min(255, s * sScale); }
        const [r, g, b] = hsvToRgb(h, s, v);
        d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b);
      }
    }
    save(out, name);
  }
  return true;
}

// ---- drawing helpers for the fallback tiles and the app icon
const SIZE = 1024, C = SIZE / 2, HALF = 412, RADIUS = 185; // macOS icon grid

function roundedSquareDist(x, y) {
  const qx = Math.abs(x - C) - (HALF - RADIUS), qy = Math.abs(y - C) - (HALF - RADIUS);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - RADIUS;
}

function paint(draw) {
  const png = new PNG({ width: SIZE, height: SIZE });
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [r, g, b, a] = draw(x + 0.5, y + 0.5);
      const i = (y * SIZE + x) * 4;
      png.data[i] = r; png.data[i + 1] = g; png.data[i + 2] = b; png.data[i + 3] = a;
    }
  }
  return png;
}

const cover = (d) => Math.max(0, Math.min(1, 0.5 - d));

function plainTiles() {
  for (const name of Object.keys(TARGETS)) {
    const [r, g, b] = hexRgb(HEX[name]);
    save(paint((x, y) => {
      const tile = cover(roundedSquareDist(x, y));
      const dot = cover(Math.hypot(x - C, y - C) - 150);
      return [clamp(r + (255 - r) * dot), clamp(g + (255 - g) * dot), clamp(b + (255 - b) * dot), clamp(255 * tile)];
    }), name);
  }
}

function rainbowIcon() {
  const bands = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"].map((n) => hexRgb(HEX[n]));
  const cy = 650, outer = 330, step = 40, thick = 36;
  save(paint((x, y) => {
    const tile = cover(roundedSquareDist(x, y));
    if (!tile) return [0, 0, 0, 0];
    let col = [255, 255, 255];
    const dist = Math.hypot(x - C, y - cy);
    bands.forEach((rgb, i) => {
      const d = Math.max(Math.abs(dist - (outer - i * step)) - thick / 2, y - cy);
      const k = cover(d);
      if (k) col = col.map((c, j) => c + (rgb[j] - c) * k);
    });
    return [clamp(col[0]), clamp(col[1]), clamp(col[2]), clamp(255 * tile)];
  }), "rainbow");
}

let made = false;
if (basePath !== "-") {
  try {
    made = fromBase(PNG.sync.read(readFileSync(basePath)));
  } catch (error) {
    console.error(`Couldn't read ${basePath}: ${error.message}`);
  }
}
if (!made) {
  console.error("Using plain coloured tiles instead of Claude's icon.");
  plainTiles();
}
rainbowIcon();
console.log(`Icons written to ${outDir}`);
