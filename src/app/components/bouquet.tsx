"use client";

import React, { useEffect, useRef } from "react";

const SPIN_SPEED = 0.6;
const TILT = 0.3;
const CAM_DIST = 4.0;
const MESSAGE = "Te amo demasiado, mi princesita hermosa ♥";
const NUM_HEARTS = 18;
const PIVOT_Y = 0.2;

const WHITE = [244, 248, 251, 254, 255, 231];
const PINK = [125, 162, 168, 205, 211, 218, 225];
const RED = [52, 88, 124, 160, 196, 203];
const PURPLE = [54, 91, 97, 134, 140, 183];
const YELLOW = [136, 178, 214, 220, 226, 229];
const ORANGE = [130, 166, 202, 208, 214, 216];
const GREENS = [22, 28, 28, 34, 35, 71, 77, 114];
const PAPER = [101, 144, 187, 223, 230, 231];
const RIBBON = [88, 125, 161, 197, 204, 211];
const HEART_COLORS = [161, 197, 204, 205, 211, 218];
const MSG_COLORS = [161, 168, 205, 211, 218, 225, 218, 211, 205, 168];

const SHADE = ".:-=+*%@";
const PETAL_SHADE = "+*#%";
const TULIP_COLORS = [RED, PINK, YELLOW, PURPLE, ORANGE, WHITE];

const _L: Vec3 = [-0.45, 0.6, 0.66];
const _n = Math.hypot(_L[0], _L[1], _L[2]);
const [LX, LY, LZ] = [_L[0] / _n, _L[1] / _n, _L[2] / _n];

type Vec3 = [number, number, number];

interface Point3D {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  pal: number[];
  tone: number;
  twoSided: boolean;
  override: string | null;
}

interface Flower {
  pos: Vec3;
  pal: number[];
  R: number;
}

interface BabyBreath {
  x: number;
  y: number;
  z: number;
  phase: number;
}

interface Sparkle {
  x: number;
  y: number;
  z: number;
  phase: number;
  speed: number;
}

interface Heart {
  x: number;
  y: number;
  speed: number;
  phase: number;
  color: number;
}

interface Scene {
  pts: Point3D[];
  flowers: Flower[];
  babies: BabyBreath[];
  sparkles: Sparkle[];
}

const ANSI_CACHE: Record<number, string> = {};
function ansi256ToCss(code: number): string {
  if (ANSI_CACHE[code]) return ANSI_CACHE[code];
  let r = 0,
    g = 0,
    b = 0;
  if (code >= 16 && code <= 231) {
    const idx = code - 16;
    const levels = [0, 95, 135, 175, 215, 255];
    r = levels[Math.floor(idx / 36)];
    g = levels[Math.floor((idx % 36) / 6)];
    b = levels[idx % 6];
  } else if (code >= 232 && code <= 255) {
    const gray = 8 + (code - 232) * 10;
    r = g = b = gray;
  }
  const css = `rgb(${r},${g},${b})`;
  ANSI_CACHE[code] = css;
  return css;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  const random = () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const uniform = (a: number, b: number) => a + (b - a) * random();
  return { random, uniform };
}

function norm(v: Vec3): Vec3 {
  const m = Math.hypot(v[0], v[1], v[2]) || 1.0;
  return [v[0] / m, v[1] / m, v[2] / m];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function add(p: Vec3, d: Vec3, k: number): Vec3 {
  return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
}

function buildScene(): Scene {
  const rnd = createRng(21);
  const pts: Point3D[] = [];
  const neck: Vec3 = [0.0, -0.12, 0.0];

  const C: Vec3 = [0.0, 0.12, 0.0];
  const D = 0.64;
  const N = 10;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const heads: Array<[Vec3, Vec3]> = [];

  for (let i = 0; i < N; i++) {
    const el = ((88 - 60 * Math.sqrt(i / (N - 1))) * Math.PI) / 180;
    const az = i * golden;
    const d: Vec3 = [
      Math.cos(el) * Math.cos(az),
      Math.sin(el),
      Math.cos(el) * Math.sin(az),
    ];
    const pos = add(C, d, D * rnd.uniform(0.92, 1.05));
    heads.push([pos, norm(d)]);
  }

  const flowers: Flower[] = [];
  heads.forEach(([pos, axis], idx) => {
    const base = add(pos, axis, -0.03);
    for (let j = 0; j < 70; j++) {
      const t = j / 69;
      pts.push({
        x: base[0] + (neck[0] - base[0]) * t,
        y: base[1] + (neck[1] - base[1]) * t,
        z: base[2] + (neck[2] - base[2]) * t,
        nx: axis[0],
        ny: 0.0,
        nz: axis[2],
        pal: GREENS,
        tone: -0.15,
        twoSided: true,
        override: null,
      });
    }

    flowers.push({
      pos,
      pal: TULIP_COLORS[idx % TULIP_COLORS.length],
      R: rnd.uniform(0.11, 0.13),
    });
  });

  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.4) / 8) * 2 * Math.PI;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const base: Vec3 = [0.26 * c, 0.3, 0.26 * s];
    const d = norm([c, 0.15, s]);
    const side: Vec3 = [-s, 0.0, c];
    const n = norm(cross(side, d));
    const L = 0.3;
    const W = 0.07;

    for (let ti = 0; ti < 32; ti++) {
      const t = ti / 31;
      for (let wi = -5; wi <= 5; wi++) {
        const w = wi / 5;
        const curl = 0.025 * w * w;
        pts.push({
          x:
            base[0] +
            d[0] * L * t +
            side[0] * W * Math.sin(Math.PI * t) * w +
            n[0] * curl,
          y: base[1] + d[1] * L * t - 0.1 * t * t + n[1] * curl,
          z:
            base[2] +
            d[2] * L * t +
            side[2] * W * Math.sin(Math.PI * t) * w +
            n[2] * curl,
          nx: n[0],
          ny: n[1],
          nz: n[2],
          pal: GREENS,
          tone: wi === 0 ? -0.25 : 0.0,
          twoSided: true,
          override: null,
        });
      }
    }
  }

  const [y0, y1, r0, r1] = [-0.2, 0.3, 0.06, 0.36];
  const k = (r1 - r0) / (y1 - y0);
  const rings = 50;
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    const r = r0 + (r1 - r0) * t;
    const count = Math.max(8, Math.floor(170 * r));
    for (let j = 0; j < count; j++) {
      const ph = ((j + rnd.random()) / count) * 2 * Math.PI;
      const c = Math.cos(ph);
      const s = Math.sin(ph);
      let y = y0 + (y1 - y0) * t;
      if (t > 0.9) y += 0.03 * Math.sin(9 * ph);
      const fold = 0.3 * (Math.abs(Math.sin(5 * ph)) - 0.6);
      const nn = norm([c, -k, s]);
      pts.push({
        x: r * c,
        y,
        z: r * s,
        nx: nn[0],
        ny: nn[1],
        nz: nn[2],
        pal: PAPER,
        tone: fold,
        twoSided: false,
        override: null,
      });
    }
  }

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 2 * Math.PI;
    const sx = 0.025 * Math.cos(a);
    const sz = 0.025 * Math.sin(a);
    for (let j = 0; j < 40; j++) {
      const t = j / 39;
      pts.push({
        x: sx * (1 + 1.2 * t),
        y: -0.2 - 0.3 * t,
        z: sz * (1 + 1.2 * t),
        nx: Math.cos(a),
        ny: 0.0,
        nz: Math.sin(a),
        pal: GREENS,
        tone: -0.1,
        twoSided: true,
        override: null,
      });
    }
  }

  const by = -0.12;
  const br = r0 + k * (by - y0) + 0.01;
  for (let j = 0; j < 90; j++) {
    const ph = (j / 90) * 2 * Math.PI;
    for (const dy of [-0.012, 0.0, 0.012]) {
      pts.push({
        x: br * Math.cos(ph),
        y: by + dy,
        z: br * Math.sin(ph),
        nx: Math.cos(ph),
        ny: 0.0,
        nz: Math.sin(ph),
        pal: RIBBON,
        tone: 0.0,
        twoSided: false,
        override: null,
      });
    }
  }

  const knot: Vec3 = [0.0, by, br + 0.01];
  for (const side of [-1, 1]) {
    for (let j = 0; j < 70; j++) {
      const a = (j / 70) * 2 * Math.PI;
      const lx = side * (0.07 + 0.07 * Math.cos(a));
      const ly =
        0.04 * Math.sin(a) + (0.02 * (0.07 + 0.07 * Math.cos(a))) / 0.14;
      for (const fill of [1.0, 0.7]) {
        pts.push({
          x: knot[0] + lx * fill,
          y: knot[1] + ly * fill,
          z: knot[2] + 0.01,
          nx: side * 0.3,
          ny: 0.2,
          nz: 0.93,
          pal: RIBBON,
          tone: 0.1,
          twoSided: true,
          override: null,
        });
      }
    }
    for (let j = 0; j < 30; j++) {
      const t = j / 29;
      pts.push({
        x: knot[0] + side * 0.06 * t,
        y: knot[1] - 0.15 * t,
        z: knot[2] + 0.015,
        nx: side * 0.2,
        ny: 0.0,
        nz: 0.98,
        pal: RIBBON,
        tone: -0.05 + 0.05 * Math.sin(t * 9),
        twoSided: true,
        override: null,
      });
    }
  }

  for (const dx of [-0.01, 0.0, 0.01]) {
    pts.push({
      x: dx,
      y: by,
      z: knot[2] + 0.02,
      nx: 0,
      ny: 0,
      nz: 1,
      pal: RIBBON,
      tone: 0.2,
      twoSided: true,
      override: "@",
    });
  }

  const babies: BabyBreath[] = [];
  for (let i = 0; i < 90; i++) {
    const a = rnd.random() * 2 * Math.PI;
    const el = rnd.uniform(0.3, 1.4);
    const rr = rnd.uniform(0.4, 0.58);
    babies.push({
      x: rr * Math.cos(a) * Math.cos(el),
      y: C[1] + rr * Math.sin(el),
      z: rr * Math.sin(a) * Math.cos(el),
      phase: rnd.uniform(0, 6.28),
    });
  }

  const sparkles: Sparkle[] = [];
  for (let i = 0; i < 30; i++) {
    const a = rnd.random() * 2 * Math.PI;
    const rr = rnd.uniform(0.75, 0.95);
    sparkles.push({
      x: rr * Math.cos(a),
      y: rnd.uniform(-0.3, 1.0),
      z: rr * Math.sin(a),
      phase: rnd.uniform(0, 6.28),
      speed: rnd.uniform(1.5, 4.0),
    });
  }

  return { pts, flowers, babies, sparkles };
}

function updateHearts(hearts: Heart[], dt: number) {
  while (hearts.length < NUM_HEARTS) {
    hearts.push({
      x: Math.random(),
      y: 1.0 + Math.random(),
      speed: 0.03 + Math.random() * 0.05,
      phase: Math.random() * 6.28,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    });
  }
  for (const h of hearts) {
    h.y -= h.speed * dt;
    if (h.y < 0) {
      h.x = Math.random();
      h.y = 1.0;
      h.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    }
  }
}

export default function Bouquet() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const container = canvas.parentElement;
    if (!container) return;

    const scene = buildScene();
    const hearts: Heart[] = [];
    const fontSize = 14;
    const lineHeight = 16;
    const fontFamily =
      getComputedStyle(container).fontFamily ||
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    const font = `${fontSize}px ${fontFamily}`;

    let width = 0;
    let height = 0;
    let cols = 80;
    let rows = 30;
    let charWidth = 8.4;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      charWidth = ctx.measureText("M").width || 8.4;
      cols = Math.max(20, Math.floor(width / charWidth));
      rows = Math.max(12, Math.floor(height / lineHeight));
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    document.fonts?.ready.then(resize);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const t = (now - startTime) / 1000;

      updateHearts(hearts, dt);

      const total = cols * rows;
      const chars = new Array<string>(total).fill(" ");
      const colors = new Int16Array(total);
      const zbuf = new Float32Array(total).fill(-1e9);

      const viewRows = rows - 1;
      const scale = Math.max(
        1.0,
        Math.min((viewRows - 2) / 1.45, (cols - 2) / 2.7),
      );
      const sxScale = scale * 2.0;
      const cx = cols / 2;
      const cy = 0.78 * scale;

      const ang = t * SPIN_SPEED;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);

      const project = (
        x: number,
        y: number,
        z: number,
      ): [number, number, number] => {
        const xr = x * ca - z * sa;
        const zr = x * sa + z * ca;
        const yp = y - PIVOT_Y;
        const yt = yp * ct - zr * st;
        const zt = yp * st + zr * ct;
        const f = CAM_DIST / (CAM_DIST - zt);
        return [
          Math.trunc(cx + xr * f * sxScale),
          Math.trunc(cy - yt * f * scale),
          zt,
        ];
      };

      const projectF = (
        x: number,
        y: number,
        z: number,
      ): [number, number, number, number] => {
        const xr = x * ca - z * sa;
        const zr = x * sa + z * ca;
        const yp = y - PIVOT_Y;
        const yt = yp * ct - zr * st;
        const zt = yp * st + zr * ct;
        const f = CAM_DIST / (CAM_DIST - zt);
        return [cx + xr * f * sxScale, cy - yt * f * scale, zt, f];
      };

      const plot = (
        col: number,
        row: number,
        z: number,
        ch: string,
        color: number,
      ) => {
        if (row >= 0 && row < viewRows && col >= 0 && col < cols) {
          const idx = row * cols + col;
          if (z > zbuf[idx]) {
            zbuf[idx] = z;
            chars[idx] = ch;
            colors[idx] = color;
          }
        }
      };

      for (const h of hearts) {
        const rawCol = Math.trunc(
          (h.x + 0.015 * Math.sin(t * 1.2 + h.phase)) * cols,
        );
        const col = ((rawCol % cols) + cols) % cols;
        plot(col, Math.trunc(h.y * viewRows), -50, "♥", h.color);
      }

      for (const p of scene.pts) {
        const [col, row, zt] = project(p.x, p.y, p.z);
        const nxr = p.nx * ca - p.nz * sa;
        const nzr = p.nx * sa + p.nz * ca;
        const nyt = p.ny * ct - nzr * st;
        const nzt = p.ny * st + nzr * ct;
        let dot = nxr * LX + nyt * LY + nzt * LZ;
        if (p.twoSided && dot < 0) dot = -dot * 0.55;
        const b = Math.min(
          0.999,
          Math.max(0.0, 0.25 + 0.75 * Math.max(0.0, dot) + p.tone),
        );
        const ch =
          p.override === "P"
            ? PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)]
            : p.override || SHADE[Math.floor(b * SHADE.length)];
        plot(col, row, zt, ch, p.pal[Math.floor(b * p.pal.length)]);
      }

      for (const fl of scene.flowers) {
        const [fx, fy, zt, f] = projectF(fl.pos[0], fl.pos[1], fl.pos[2]);
        const rx = fl.R * f * sxScale;
        const ry = fl.R * f * scale;
        const dim = -0.4 * (1 - Math.min(1.0, Math.max(0.0, (zt + 0.6) / 1.2)));

        for (
          let row = Math.trunc(fy - ry) - 1;
          row <= Math.trunc(fy + ry) + 1;
          row++
        ) {
          const dy = (row + 0.5 - fy) / ry;
          for (
            let col = Math.trunc(fx - rx) - 1;
            col <= Math.trunc(fx + rx) + 1;
            col++
          ) {
            const dx = (col + 0.5 - fx) / rx;
            const v = (1 - dy) / 2;
            if (v < 0 || v > 1) continue;
            const hw =
              0.62 * Math.sin(Math.PI * 0.5 * Math.min(1.0, v * 1.5 + 0.05));
            if (hw <= 0 || Math.abs(dx) > hw) continue;
            const xn = dx / hw;
            if (v > 0.72 + 0.28 * Math.cos(1.5 * Math.PI * xn) ** 2) continue;
            const seam =
              Math.abs(Math.abs(xn) - 0.33) < 0.12 && v > 0.3 ? -0.25 : 0.0;
            const b = Math.min(
              0.999,
              Math.max(0.0, 0.55 - 0.3 * xn + 0.1 * v + seam + dim),
            );
            plot(
              col,
              row,
              zt + 0.03,
              PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)],
              fl.pal[Math.floor(b * fl.pal.length)],
            );
          }
        }
      }

      for (const b of scene.babies) {
        const [col, row, zt] = project(b.x, b.y, b.z);
        const star = Math.sin(t * 2 + b.phase) > 0.6;
        plot(col, row, zt + 0.02, star ? "*" : "·", star ? 231 : 255);
      }

      for (const sp of scene.sparkles) {
        const [col, row, zt] = project(sp.x, sp.y, sp.z);
        const tw = Math.sin(t * sp.speed + sp.phase);
        if (tw > 0.85) plot(col, row, zt, "*", 231);
        else if (tw > 0.4) plot(col, row, zt, "+", 225);
        else if (tw > 0.0) plot(col, row, zt, "·", 218);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.font = font;
      ctx.textBaseline = "top";

      let lastColor = -1;
      for (let r = 0; r < rows; r++) {
        const y = r * lineHeight;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          const ch = chars[rowOffset + c];
          if (ch === " ") continue;
          const colCode = colors[rowOffset + c];
          if (colCode !== lastColor) {
            lastColor = colCode;
            ctx.fillStyle = ansi256ToCss(colCode);
          }
          ctx.fillText(ch, c * charWidth, y);
        }
      }

      const shift = Math.floor(t * 6);
      const msgY = height - 2 * lineHeight;
      const msgX = Math.max(0, (width - MESSAGE.length * charWidth) / 2);
      let lastMsgColor = -1;
      for (let i = 0; i < MESSAGE.length; i++) {
        const colCode = MSG_COLORS[(i + shift) % MSG_COLORS.length];
        if (colCode !== lastMsgColor) {
          lastMsgColor = colCode;
          ctx.fillStyle = ansi256ToCss(colCode);
        }
        ctx.fillText(MESSAGE[i], msgX + i * charWidth, msgY);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label={`Ramo de tulipanes animado con el mensaje: ${MESSAGE}`}
      />
    </div>
  );
}
