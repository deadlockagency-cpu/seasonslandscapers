"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import JetexTitle from "@/components/kit/JetexTitle";
import ColorBlockReveal from "@/components/animation/ColorBlockReveal";
import CharacterStaggerButton from "@/components/library/osmo/buttons/CharacterStaggerButton";

gsap.registerPlugin(ScrollTrigger);

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type HeroButton = { text: string; href: string };

export type HeroLawnMowerProps = {
  eyebrow?: string;
  title?: string;
  serifTitle?: string;
  primaryButton?: HeroButton;
  secondaryButton?: HeroButton;
  tagline?: string;
  scrollHint?: string;
  /** Optional transparent top-down PNG mower image (facing right / +X). */
  mowerImageSrc?: string;
  desktopLanes?: number;
  mobileLanes?: number;
  /** Extra scroll distance while hero stays pinned, in vh units. */
  scrollLengthVh?: number;
  /** Fraction of scroll progress at the end spent holding the finished lawn. */
  holdFraction?: number;
  introDelay?: number;
  ariaLabel?: string;
  className?: string;
};

type PathSegment =
  | {
      kind: "straight";
      lane: number;
      dir: 1 | -1;
      startS: number;
      endS: number;
      length: number;
      y: number;
      fromX: number;
      toX: number;
    }
  | {
      kind: "turn";
      lane: number;
      dir: 1 | -1;
      startS: number;
      endS: number;
      length: number;
      centerX: number;
      centerY: number;
      rx: number;
      ry: number;
    }
  | {
      kind: "exit";
      lane: number;
      dir: 1 | -1;
      startS: number;
      endS: number;
      length: number;
      y: number;
      fromX: number;
      toX: number;
    };

type MowerMetrics = {
  width: number;
  height: number;
  /** Distance from left edge of mower box to the deck cut line (+X is forward). */
  anchorX: number;
  /** Distance from top edge of mower box to centerline. */
  anchorY: number;
  /** Distance from cut line forward to front bumper. */
  frontExtent: number;
  /** Distance from cut line rearward to handle tip. */
  rearExtent: number;
};

type LawnTextures = {
  uncut: HTMLCanvasElement;
  cutLight: HTMLCanvasElement;
  cutDark: HTMLCanvasElement;
};

type Clipping = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  len: number;
  thick: number;
  life: number;
  maxLife: number;
  color: string;
};

type Pose = {
  x: number;
  y: number;
  angle: number;
  lane: number;
  dir: 1 | -1;
  inTurn: boolean;
  inExit: boolean;
  turnT: number;
  turnCenterX: number;
};

const EXPO_OUT = [0.19, 1, 0.22, 1] as const;
const MOBILE_BREAKPOINT = 768;
const DECK_SPAN_RATIO = 0.94; // Deck occupies y = 6..194 of viewBox height 200
const ANCHOR_X_RATIO = 112 / 240; // Rear-center cutting edge line in viewBox width 240
const CUT_COLORS_LIGHT = ["#6c9f4d", "#5f9142", "#78ab57", "#53843a"];
const CUT_COLORS_DARK = ["#467437", "#3a652d", "#528241", "#335a28"];
const CLIP_COLORS = ["#6da04b", "#548238", "#7fb35c", "#3f6a2e", "#8bc066", "#4b7534"];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function computeMowerMetrics(w: number, laneH: number): MowerMetrics {
  // Deck width slightly overlaps laneH so no uncut hairline gaps ever appear.
  const height = Math.ceil(laneH * 1.045 / DECK_SPAN_RATIO);
  // Keep proportions balanced across wide desktop monitors and tall mobile viewports.
  const idealWidth = height * 1.18;
  const maxWidth = Math.max(laneH * 0.88, w * 0.44);
  const width = Math.min(idealWidth, maxWidth);
  const anchorX = width * ANCHOR_X_RATIO;
  const anchorY = height * 0.5;
  return {
    width,
    height,
    anchorX,
    anchorY,
    frontExtent: width - anchorX,
    rearExtent: anchorX,
  };
}

function buildPath(w: number, h: number, lanes: number, mower: MowerMetrics): { segments: PathSegment[]; totalLength: number } {
  const laneH = h / lanes;
  const segments: PathSegment[] = [];
  let cursor = 0;

  // Keep the mower body visible inside the viewport edges during each smooth U-turn.
  const edgePad = Math.min(mower.height * 0.5, w * 0.22);
  const turnRy = laneH * 0.5;
  const maxRx = Math.max(20, w * 0.5 - edgePad - 32);
  const turnRx = Math.min(laneH * 0.4, w * 0.11, maxRx);
  const rightTurnX = Math.max(w * 0.5, w - edgePad - turnRx);
  const leftTurnX = Math.min(w * 0.5, edgePad + turnRx);
  const turnLen = Math.PI * ((turnRx + turnRy) * 0.5);

  for (let i = 0; i < lanes; i++) {
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const y = (i + 0.5) * laneH;
    const fromX = i === 0 ? 0 : dir === 1 ? leftTurnX : rightTurnX;
    const toX =
      i === lanes - 1
        ? dir === 1
          ? w
          : 0
        : dir === 1
          ? rightTurnX
          : leftTurnX;
    const straightLen = Math.max(1, Math.abs(toX - fromX));

    segments.push({
      kind: "straight",
      lane: i,
      dir,
      startS: cursor,
      endS: cursor + straightLen,
      length: straightLen,
      y,
      fromX,
      toX,
    });
    cursor += straightLen;

    if (i < lanes - 1) {
      segments.push({
        kind: "turn",
        lane: i,
        dir,
        startS: cursor,
        endS: cursor + turnLen,
        length: turnLen,
        centerX: toX,
        centerY: (i + 1) * laneH,
        rx: turnRx,
        ry: turnRy,
      });
      cursor += turnLen;
    } else {
      const exitDist = mower.rearExtent + 28;
      segments.push({
        kind: "exit",
        lane: i,
        dir,
        startS: cursor,
        endS: cursor + exitDist,
        length: exitDist,
        y,
        fromX: toX,
        toX: dir === 1 ? w + exitDist : -exitDist,
      });
      cursor += exitDist;
    }
  }

  return { segments, totalLength: cursor };
}

function samplePose(segments: PathSegment[], totalLength: number, mowProgress: number): Pose {
  const s = clamp(mowProgress, 0, 1) * totalLength;
  let seg = segments[segments.length - 1];
  for (let i = 0; i < segments.length; i++) {
    if (s <= segments[i].endS) {
      seg = segments[i];
      break;
    }
  }
  const t = seg.length > 0 ? clamp((s - seg.startS) / seg.length, 0, 1) : 1;

  if (seg.kind === "straight") {
    return {
      x: seg.fromX + (seg.toX - seg.fromX) * t,
      y: seg.y,
      angle: seg.dir === 1 ? 0 : Math.PI,
      lane: seg.lane,
      dir: seg.dir,
      inTurn: false,
      inExit: false,
      turnT: 0,
      turnCenterX: 0,
    };
  }

  if (seg.kind === "exit") {
    return {
      x: seg.fromX + (seg.toX - seg.fromX) * t,
      y: seg.y,
      angle: seg.dir === 1 ? 0 : Math.PI,
      lane: seg.lane,
      dir: seg.dir,
      inTurn: false,
      inExit: true,
      turnT: 0,
      turnCenterX: 0,
    };
  }

  // Smooth C1 U-turn arc contained inside the viewport edges: tangent matches straight lanes at t=0 and t=1.
  const phi = t * Math.PI;
  const x = seg.centerX + seg.dir * seg.rx * Math.sin(phi);
  const y = seg.centerY - seg.ry * Math.cos(phi);
  const dx = seg.dir * seg.rx * Math.cos(phi);
  const dy = seg.ry * Math.sin(phi);
  return {
    x,
    y,
    angle: Math.atan2(dy, dx),
    lane: seg.lane,
    dir: seg.dir,
    inTurn: true,
    inExit: false,
    turnT: t,
    turnCenterX: seg.centerX,
  };
}

function createCanvas(w: number, h: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  return c;
}

function buildUncutTexture(w: number, h: number, dpr: number): HTMLCanvasElement {
  const canvas = createCanvas(w, h, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.scale(dpr, dpr);

  const rand = mulberry32(42071);

  // Rich, slightly darker meadow base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, "#243b1e");
  baseGrad.addColorStop(0.45, "#2b4623");
  baseGrad.addColorStop(0.8, "#22391d");
  baseGrad.addColorStop(1, "#1e3219");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Organic uneven height patches (darker troughs & mossy tufts)
  const patchCount = Math.round(clamp((w * h) / 14000, 32, 95));
  for (let i = 0; i < patchCount; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const pr = 40 + rand() * Math.min(w, h) * 0.16;
    const lighter = rand() > 0.45;
    const g = ctx.createRadialGradient(px, py, 0, px, py, pr);
    if (lighter) {
      g.addColorStop(0, "rgba(70, 108, 48, 0.24)");
      g.addColorStop(1, "rgba(70, 108, 48, 0)");
    } else {
      g.addColorStop(0, "rgba(18, 33, 15, 0.34)");
      g.addColorStop(1, "rgba(18, 33, 15, 0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }

  // Deep shadow soil & undergrowth specks
  const speckCount = Math.round(clamp((w * h) / 160, 1800, 7500));
  for (let i = 0; i < speckCount; i++) {
    const sx = rand() * w;
    const sy = rand() * h;
    const sr = 0.7 + rand() * 1.6;
    ctx.fillStyle = rand() > 0.65 ? "rgba(22, 34, 17, 0.35)" : "rgba(58, 92, 40, 0.24)";
    ctx.fillRect(sx, sy, sr, sr);
  }

  // Layered tall, tousled grass blades for authentic top-down texture
  const area = w * h;
  const bladeCount = Math.round(clamp(area / 46, 7500, 26000));
  const palette = ["#1f3418", "#27411e", "#305025", "#385c2b", "#416830", "#4b7435", "#2c4722"];

  ctx.lineCap = "round";
  // Pass 1: shadowed base blades
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < Math.floor(bladeCount * 0.42); i++) {
    const x = rand() * w;
    const y = rand() * h;
    const angle = rand() * Math.PI * 2;
    const len = 8 + rand() * 14;
    const bend = (rand() - 0.5) * 6;
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    const cx = (x + ex) * 0.5 - Math.sin(angle) * bend;
    const cy = (y + ey) * 0.5 + Math.cos(angle) * bend;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
  }
  ctx.strokeStyle = "rgba(18, 32, 14, 0.52)";
  ctx.stroke();

  // Pass 2: mid-tone taller uneven blades grouped by color for fast canvas draw
  for (let cIdx = 0; cIdx < palette.length; cIdx++) {
    ctx.beginPath();
    ctx.lineWidth = 1.0 + (cIdx % 3) * 0.3;
    const groupSize = Math.floor((bladeCount * 0.58) / palette.length);
    for (let i = 0; i < groupSize; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const angle = rand() * Math.PI * 2;
      const len = 6 + rand() * 13;
      const bend = (rand() - 0.5) * 5;
      const ex = x + Math.cos(angle) * len;
      const ey = y + Math.sin(angle) * len;
      const cx = (x + ex) * 0.5 - Math.sin(angle) * bend;
      const cy = (y + ey) * 0.5 + Math.cos(angle) * bend;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
    }
    ctx.strokeStyle = palette[cIdx];
    ctx.globalAlpha = cIdx >= 4 ? 0.62 : 0.72;
    ctx.stroke();
  }

  // Pass 3: sparse sun-caught tall blade tips
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = "#628c45";
  ctx.beginPath();
  const tipCount = Math.round(clamp(area / 450, 700, 2800));
  for (let i = 0; i < tipCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const angle = rand() * Math.PI * 2;
    const len = 5 + rand() * 9;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Tiny occasional clover/wildflower flecks for natural garden authenticity
  const fleckCount = Math.round(clamp(area / 16000, 12, 48));
  for (let i = 0; i < fleckCount; i++) {
    const fx = rand() * w;
    const fy = rand() * h;
    const fr = 1.2 + rand() * 1.4;
    ctx.fillStyle = rand() > 0.35 ? "rgba(218, 224, 178, 0.28)" : "rgba(182, 162, 108, 0.24)";
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle vignette to ground the edges
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.58);
  vig.addColorStop(0, "rgba(10, 20, 10, 0)");
  vig.addColorStop(1, "rgba(10, 20, 10, 0.24)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

function buildCutTexture(w: number, h: number, dpr: number, variant: "light" | "dark"): HTMLCanvasElement {
  const canvas = createCanvas(w, h, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.scale(dpr, dpr);

  const rand = mulberry32(variant === "light" ? 91237 : 58291);
  const colors = variant === "light" ? CUT_COLORS_LIGHT : CUT_COLORS_DARK;

  // Crisp manicured turf base with subtle sunlight lift across the lawn
  const g = ctx.createLinearGradient(0, 0, w * 0.3, h);
  if (variant === "light") {
    g.addColorStop(0, "#689a49");
    g.addColorStop(0.5, "#609243");
    g.addColorStop(1, "#57883d");
  } else {
    g.addColorStop(0, "#416e33");
    g.addColorStop(0.5, "#3b652e");
    g.addColorStop(1, "#355c2a");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal roller-brushed sheen streaks
  const streakCount = Math.round(clamp(h / 2.2, 160, 560));
  for (let i = 0; i < streakCount; i++) {
    const sy = rand() * h;
    const sh = 0.8 + rand() * 2.2;
    const bright = rand() > 0.5;
    ctx.fillStyle =
      variant === "light"
        ? bright
          ? "rgba(148, 198, 108, 0.09)"
          : "rgba(52, 86, 36, 0.07)"
        : bright
          ? "rgba(104, 152, 74, 0.08)"
          : "rgba(22, 42, 19, 0.1)";
    ctx.fillRect(0, sy, w, sh);
  }

  // Natural organic tonal modulation so stripes look alive, never flat plastic
  const patchCount = Math.round(clamp((w * h) / 22000, 18, 60));
  for (let i = 0; i < patchCount; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const pr = 50 + rand() * Math.min(w, h) * 0.18;
    const pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
    if (rand() > 0.5) {
      pg.addColorStop(0, variant === "light" ? "rgba(155, 206, 114, 0.08)" : "rgba(108, 154, 78, 0.07)");
      pg.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      pg.addColorStop(0, variant === "light" ? "rgba(44, 74, 30, 0.08)" : "rgba(18, 36, 15, 0.11)");
      pg.addColorStop(1, "rgba(0,0,0,0)");
    }
    ctx.fillStyle = pg;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }

  // Fine dense short-trimmed turf stipple
  const stippleCount = Math.round(clamp((w * h) / 55, 7000, 22000));
  for (let cIdx = 0; cIdx < colors.length; cIdx++) {
    ctx.fillStyle = colors[cIdx];
    ctx.globalAlpha = variant === "light" ? 0.38 : 0.42;
    const perColor = Math.floor(stippleCount / colors.length);
    for (let i = 0; i < perColor; i++) {
      const sx = rand() * w;
      const sy = rand() * h;
      const sw = 1.6 + rand() * 3.0;
      const sh = 0.8 + rand() * 1.1;
      ctx.fillRect(sx, sy, sw, sh);
    }
  }
  ctx.globalAlpha = 1;

  // Soft edge vignette matching uncut layer
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.58);
  vig.addColorStop(0, "rgba(10, 20, 10, 0)");
  vig.addColorStop(1, "rgba(10, 20, 10, 0.16)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

function drawLawnFrame(
  ctx: CanvasRenderingContext2D,
  textures: LawnTextures,
  w: number,
  h: number,
  dpr: number,
  lanes: number,
  pose: Pose,
  mowProgress: number,
  clippings: Clipping[],
  finished: boolean,
) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // 1. Base uncut lawn (skipped when 100% finished for zero overdraw)
  if (!finished) {
    ctx.drawImage(textures.uncut, 0, 0, w, h);
  }

  const laneH = h / lanes;

  // 2. Cut striped lanes strictly behind the mower deck
  for (let i = 0; i < lanes; i++) {
    const tex = i % 2 === 0 ? textures.cutLight : textures.cutDark;
    const y0 = Math.floor(i * laneH);
    const y1 = i === lanes - 1 ? h : Math.ceil((i + 1) * laneH);

    let cutX0 = 0;
    let cutX1 = 0;

    if (finished || i < pose.lane || (i === pose.lane && pose.inExit)) {
      cutX0 = 0;
      cutX1 = w;
    } else if (pose.inTurn) {
      const phi = pose.turnT * Math.PI;
      if (i === pose.lane) {
        if (pose.turnT <= 0.5) {
          const reach = Math.sin(phi);
          if (pose.dir === 1) {
            cutX0 = 0;
            cutX1 = pose.turnCenterX + (w - pose.turnCenterX) * reach;
          } else {
            cutX0 = pose.turnCenterX * (1 - reach);
            cutX1 = w;
          }
        } else {
          cutX0 = 0;
          cutX1 = w;
        }
      } else if (i === pose.lane + 1 && pose.turnT > 0.5) {
        const pullIn = 1 - Math.sin(phi);
        if (pose.dir === 1) {
          cutX0 = w - (w - pose.turnCenterX) * pullIn;
          cutX1 = w;
        } else {
          cutX0 = 0;
          cutX1 = pose.turnCenterX * pullIn;
        }
      }
    } else if (i === pose.lane && mowProgress > 0) {
      if (pose.dir === 1) {
        cutX0 = 0;
        cutX1 = clamp(pose.x, 0, w);
      } else {
        cutX0 = clamp(pose.x, 0, w);
        cutX1 = w;
      }
    }

    const cw = cutX1 - cutX0;
    if (cw > 0.25) {
      // Source rectangle in backing pixels stays exact 1:1 with canvas coordinates, clamped safely for fractional DPR.
      const sx = clamp(Math.floor(cutX0 * dpr), 0, Math.max(0, tex.width - 1));
      const sy = clamp(Math.floor(y0 * dpr), 0, Math.max(0, tex.height - 1));
      const sxEnd = clamp(Math.ceil(cutX1 * dpr), sx + 1, tex.width);
      const syEnd = clamp(Math.ceil(y1 * dpr), sy + 1, tex.height);
      const sw = sxEnd - sx;
      const sh = syEnd - sy;
      ctx.drawImage(tex, sx, sy, sw, sh, sx / dpr, sy / dpr, sw / dpr, sh / dpr);

      // Subtle crisp stripe seam shade at completed lane boundaries
      if (i > 0) {
        ctx.fillStyle = "rgba(18, 36, 16, 0.14)";
        ctx.fillRect(cutX0, y0, cw, 1);
      }
      if (i % 2 === 0) {
        ctx.fillStyle = "rgba(218, 240, 185, 0.08)";
        ctx.fillRect(cutX0, y0 + 1, cw, 1);
      }
    }
  }

  // 3. Soft shadow right along the active cut line just behind the deck skirt
  if (!finished && !pose.inTurn && !pose.inExit && mowProgress > 0 && pose.x > 0 && pose.x < w) {
    const y0 = pose.lane * laneH;
    const edgeW = 10;
    const gx = pose.dir === 1 ? pose.x - edgeW : pose.x;
    const edgeGrad = ctx.createLinearGradient(gx, 0, gx + edgeW, 0);
    if (pose.dir === 1) {
      edgeGrad.addColorStop(0, "rgba(12, 26, 12, 0)");
      edgeGrad.addColorStop(1, "rgba(12, 26, 12, 0.24)");
    } else {
      edgeGrad.addColorStop(0, "rgba(12, 26, 12, 0.24)");
      edgeGrad.addColorStop(1, "rgba(12, 26, 12, 0)");
    }
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(gx, y0, edgeW, laneH);
  }

  // 4. Grass clipping particles flying behind the moving mower
  if (clippings.length > 0) {
    ctx.save();
    for (let i = 0; i < clippings.length; i++) {
      const p = clippings[i];
      const alpha = clamp(1 - p.life / p.maxLife, 0, 1);
      if (alpha <= 0.02) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.len * 0.5, -p.thick * 0.5, p.len, p.thick);
      ctx.restore();
    }
    ctx.restore();
  }
}

/** Realistic top-down SVG lawn mower facing right (+X). Deck spans y=6..194 of viewBox 240x200. */
function LawnMowerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      aria-hidden="true"
      className={cn("block h-full w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id="lm-deck" x1="112" y1="6" x2="226" y2="194" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1b2f24" />
          <stop offset="48%" stopColor="#284334" />
          <stop offset="100%" stopColor="#16271e" />
        </linearGradient>
        <linearGradient id="lm-deck-lip" x1="112" y1="10" x2="232" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3c5a48" />
          <stop offset="55%" stopColor="#6c8073" />
          <stop offset="100%" stopColor="#2c4436" />
        </linearGradient>
        <linearGradient id="lm-hood" x1="126" y1="62" x2="206" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#273e31" />
          <stop offset="50%" stopColor="#1a2c22" />
          <stop offset="100%" stopColor="#121e17" />
        </linearGradient>
        <linearGradient id="lm-bag" x1="42" y1="54" x2="112" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2b2d2a" />
          <stop offset="50%" stopColor="#3c3f39" />
          <stop offset="100%" stopColor="#222420" />
        </linearGradient>
        <linearGradient id="lm-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4d1c8" />
          <stop offset="50%" stopColor="#8c908a" />
          <stop offset="100%" stopColor="#4c514d" />
        </linearGradient>
        <linearGradient id="lm-bronze" x1="138" y1="74" x2="196" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c6ad88" />
          <stop offset="50%" stopColor="#a68a64" />
          <stop offset="100%" stopColor="#776143" />
        </linearGradient>
        <pattern id="lm-mesh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <line x1="0" y1="0" x2="6" y2="0" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Grounded contact shadow */}
      <g opacity="0.34" transform="translate(-6, 8)">
        <rect x="108" y="8" width="114" height="184" rx="22" fill="#09120a" />
        <rect x="44" y="54" width="72" height="92" rx="18" fill="#09120a" />
        <rect x="74" y="22" width="46" height="20" rx="6" fill="#09120a" />
        <rect x="74" y="158" width="46" height="20" rx="6" fill="#09120a" />
      </g>

      {/* Rear drive wheels with tread */}
      <g>
        <rect x="76" y="20" width="46" height="22" rx="6" fill="#171918" stroke="#0d0e0d" strokeWidth="1.5" />
        <path d="M84 21v20M92 21v20M100 21v20M108 21v20M116 21v20" stroke="#2d312e" strokeWidth="2" />
        <rect x="76" y="158" width="46" height="22" rx="6" fill="#171918" stroke="#0d0e0d" strokeWidth="1.5" />
        <path d="M84 159v20M92 159v20M100 159v20M108 159v20M116 159v20" stroke="#2d312e" strokeWidth="2" />
      </g>

      {/* Axles & tubular handlebar arms */}
      <rect x="94" y="38" width="8" height="124" rx="2" fill="#2f3531" />
      <path d="M114 48 L66 42 L22 48" stroke="url(#lm-metal)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M114 152 L66 158 L22 152" stroke="url(#lm-metal)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M114 48 L66 42 L22 48" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M114 152 L66 158 L22 152" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />

      {/* Handle cross-grip & operator bail bar */}
      <path d="M22 48 C14 48, 12 58, 12 100 C12 142, 14 152, 22 152" stroke="#181b19" strokeWidth="9" strokeLinecap="round" />
      <path d="M26 58 C20 58, 18 68, 18 100 C18 132, 20 142, 26 142" stroke="#a68a64" strokeWidth="3.2" strokeLinecap="round" />
      {/* Throttle cable */}
      <path d="M40 50 C68 58, 92 78, 126 84" stroke="#151716" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Woven rear grass catcher bag */}
      <path
        d="M46 66 C46 56, 56 52, 72 52 L114 52 L114 148 L72 148 C56 148, 46 144, 46 134 Z"
        fill="url(#lm-bag)"
        stroke="#161816"
        strokeWidth="2"
      />
      <path
        d="M46 66 C46 56, 56 52, 72 52 L114 52 L114 148 L72 148 C56 148, 46 144, 46 134 Z"
        fill="url(#lm-mesh)"
      />
      <path d="M68 56 L68 144 M94 56 L94 144" stroke="rgba(0,0,0,0.28)" strokeWidth="1.8" />
      <rect x="64" y="92" width="32" height="16" rx="4" fill="#1e201d" stroke="#535750" strokeWidth="1" />
      <rect x="69" y="96" width="22" height="8" rx="2" fill="#a68a64" opacity="0.55" />

      {/* Rear deck hinged discharge flap */}
      <rect x="108" y="42" width="12" height="116" rx="3" fill="#2c3d32" stroke="#121e17" strokeWidth="1.5" />

      {/* Side discharge chute (bottom / +Y side) */}
      <path
        d="M140 184 L182 184 L176 198 L128 196 Z"
        fill="#192820"
        stroke="#0f1a14"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Heavy-duty stamped steel cutting deck spanning y = 6 .. 194 */}
      <path
        d="M112 10 L176 6 C210 6, 228 28, 232 62 C234 86, 234 114, 232 138 C228 172, 210 194, 176 194 L112 190 Z"
        fill="url(#lm-deck)"
        stroke="#0e1a13"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Brushed outer rim highlight */}
      <path
        d="M115 14 L176 10 C206 10, 223 30, 227 62 C229 86, 229 114, 227 138 C223 170, 206 190, 176 190 L115 186"
        stroke="url(#lm-deck-lip)"
        strokeWidth="2.2"
        fill="none"
      />
      {/* Recessed deck reinforcement ribs */}
      <circle cx="170" cy="100" r="56" stroke="rgba(255,255,255,0.08)" strokeWidth="1.8" />
      <circle cx="170" cy="100" r="46" stroke="rgba(0,0,0,0.24)" strokeWidth="2.5" />
      {/* Front anti-scalp roller bumper */}
      <rect x="224" y="64" width="8" height="72" rx="4" fill="#171a18" stroke="#0c0e0d" strokeWidth="1.2" />

      {/* Front caster wheels mounted tight to deck */}
      <g>
        <rect x="184" y="18" width="32" height="16" rx="5" fill="#171918" stroke="#0d0e0d" strokeWidth="1.5" />
        <path d="M192 19v14M200 19v14M208 19v14" stroke="#2d312e" strokeWidth="1.8" />
        <rect x="184" y="166" width="32" height="16" rx="5" fill="#171918" stroke="#0d0e0d" strokeWidth="1.5" />
        <path d="M192 167v14M200 167v14M208 167v14" stroke="#2d312e" strokeWidth="1.8" />
      </g>

      {/* Engine deck housing */}
      <path
        d="M128 70 C128 60, 138 56, 156 56 L192 60 C206 62, 212 76, 212 100 C212 124, 206 138, 192 140 L156 144 C138 144, 128 140, 128 130 Z"
        fill="url(#lm-hood)"
        stroke="#0f1a13"
        strokeWidth="2"
      />
      {/* Bronze signature trim ring */}
      <circle cx="168" cy="100" r="27" fill="#192820" stroke="url(#lm-bronze)" strokeWidth="2.8" />
      {/* Recoil cooling vent slots */}
      <circle cx="168" cy="100" r="19" fill="#111a15" stroke="#2f4337" strokeWidth="1.5" />
      <path
        d="M168 83v34M151 100h34M156 88l24 24M180 88l-24 24"
        stroke="#415247"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="168" cy="100" r="7.5" fill="url(#lm-bronze)" />
      <circle cx="168" cy="100" r="3" fill="#1a261f" />

      {/* Fuel cap & starter knob */}
      <circle cx="198" cy="80" r="6.5" fill="#161918" stroke="#6d716c" strokeWidth="1.2" />
      <rect x="195" y="79" width="6" height="2" rx="1" fill="#8b8f89" />
      <rect x="136" y="122" width="12" height="5" rx="2.5" fill="#a68a64" />
      {/* Cutting height deck bolts */}
      <circle cx="128" cy="24" r="2.8" fill="#9ea39b" />
      <circle cx="128" cy="176" r="2.8" fill="#9ea39b" />
      <circle cx="168" cy="16" r="2.8" fill="#9ea39b" />
      <circle cx="168" cy="184" r="2.8" fill="#9ea39b" />
    </svg>
  );
}

const HeroLawnMower = ({
  eyebrow,
  title = "Seasons Landscapers",
  serifTitle,
  primaryButton,
  secondaryButton,
  tagline,
  scrollHint = "Scroll to mow",
  mowerImageSrc,
  desktopLanes = 6,
  mobileLanes = 4,
  scrollLengthVh = 300,
  holdFraction = 0.1,
  introDelay = 0,
  ariaLabel,
  className,
}: HeroLawnMowerProps) => {
  const rootRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mowerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const [mowerSize, setMowerSize] = useState<{ width: number; height: number; anchorX: number; anchorY: number }>({
    width: 170,
    height: 144,
    anchorX: 79,
    anchorY: 72,
  });

  // Main canvas + scroll-scrubbed engine
  useEffect(() => {
    const root = rootRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!root || !sticky || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let lanes = desktopLanes;
    let textures: LawnTextures | null = null;
    let mower = computeMowerMetrics(1200, 200);
    let path = buildPath(1200, 800, desktopLanes, mower);

    let scrollProgress = reduce ? 1 : 0;
    let lastMowProgress = reduce ? 1 : 0;
    let clippings: Clipping[] = [];
    let rafId = 0;
    let lastTime = 0;
    let resizeRaf = 0;

    const applyHint = (p: number) => {
      const hintEl = hintRef.current;
      if (!hintEl) return;
      const opacity = reduce ? 0 : clamp(1 - p / 0.055, 0, 1);
      hintEl.style.opacity = String(opacity);
      hintEl.style.transform = `translate3d(0, ${(1 - opacity) * 8}px, 0)`;
    };

    const applyCard = (mowP: number) => {
      const cardEl = cardRef.current;
      if (!cardEl) return;
      if (reduce) {
        cardEl.style.opacity = "1";
        cardEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        cardEl.style.pointerEvents = "auto";
        return;
      }
      const t = clamp((mowP - 0.5) / 0.15, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      cardEl.style.opacity = String(eased);
      cardEl.style.transform = `translate3d(0, ${(1 - eased) * 24}px, 0) scale(${(0.97 + 0.03 * eased).toFixed(4)})`;
      cardEl.style.pointerEvents = eased > 0.15 ? "auto" : "none";
    };

    const applyMower = (pose: Pose, mowP: number) => {
      const el = mowerRef.current;
      if (!el) return;
      if (reduce) {
        el.style.opacity = "0";
        return;
      }
      const maxExtent = Math.max(mower.frontExtent, mower.rearExtent) + 24;
      const offLeft = pose.x < -maxExtent;
      const offRight = pose.x > width + maxExtent;
      const opacity = mowP >= 0.999 || offLeft || offRight ? 0 : 1;
      el.style.opacity = String(opacity);
      el.style.transform = `translate3d(${(pose.x - mower.anchorX).toFixed(2)}px, ${(pose.y - mower.anchorY).toFixed(2)}px, 0) rotate(${pose.angle.toFixed(4)}rad)`;
    };

    const spawnClippings = (pose: Pose, intensity: number) => {
      const maxParticles = width < MOBILE_BREAKPOINT ? 34 : 58;
      if (clippings.length >= maxParticles) return;
      const count = Math.min(maxParticles - clippings.length, Math.max(1, Math.round(intensity * (width < MOBILE_BREAKPOINT ? 4 : 6))));

      const cos = Math.cos(pose.angle);
      const sin = Math.sin(pose.angle);

      for (let i = 0; i < count; i++) {
        // Spray rearward & slightly out from the side discharge chute / rear skirt
        const fromSide = Math.random() > 0.38;
        const localX = fromSide ? mower.width * (0.04 + Math.random() * 0.14) : -mower.width * 0.04;
        const localY = fromSide ? mower.height * (0.4 + Math.random() * 0.1) : (Math.random() - 0.5) * mower.height * 0.72;

        const worldX = pose.x + localX * cos - localY * sin;
        const worldY = pose.y + localX * sin + localY * cos;

        const spraySpeed = (fromSide ? 75 : 55) + Math.random() * 95;
        const localVx = -(0.55 + Math.random() * 0.55) * spraySpeed;
        const localVy = (fromSide ? 0.55 + Math.random() * 0.55 : (Math.random() - 0.5) * 0.9) * spraySpeed;

        clippings.push({
          x: worldX,
          y: worldY,
          vx: localVx * cos - localVy * sin,
          vy: localVx * sin + localVy * cos,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 14,
          len: 4 + Math.random() * 6,
          thick: 1.4 + Math.random() * 1.4,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.26,
          color: CLIP_COLORS[Math.floor(Math.random() * CLIP_COLORS.length)],
        });
      }
    };

    const render = (now: number) => {
      rafId = 0;
      if (!textures || width <= 0 || height <= 0) return;

      const dt = lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const mowSpan = Math.max(0.2, 1 - holdFraction);
      const mowP = reduce ? 1 : clamp(scrollProgress / mowSpan, 0, 1);
      const finished = reduce || mowP >= 0.999;
      const pose = samplePose(path.segments, path.totalLength, mowP);

      const delta = mowP - lastMowProgress;
      // Spawn grass clippings only while moving forward during active continuous mowing.
      if (!reduce && !pose.inExit && delta > 0.00025 && delta < 0.12) {
        spawnClippings(pose, clamp(delta * 140, 0.25, 1.5));
      }
      lastMowProgress = mowP;

      // Update clippings with gentle drag and fade out once scrolling stops.
      if (clippings.length > 0) {
        const drag = Math.pow(0.08, dt);
        const next: Clipping[] = [];
        for (let i = 0; i < clippings.length; i++) {
          const p = clippings[i];
          p.life += dt;
          if (p.life < p.maxLife) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= drag;
            p.vy *= drag;
            p.angle += p.spin * dt;
            next.push(p);
          }
        }
        clippings = next;
      }

      drawLawnFrame(ctx, textures, width, height, dpr, lanes, pose, mowP, clippings, finished);
      applyMower(pose, mowP);
      applyHint(scrollProgress);
      applyCard(mowP);

      // Keep looping only while clipping particles are still alive; idle at 0% CPU when stopped.
      if (clippings.length > 0) {
        rafId = requestAnimationFrame(render);
      } else {
        lastTime = 0;
      }
    };

    const scheduleRender = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const rebuild = (force = false) => {
      const nextW = Math.round(sticky.clientWidth);
      const nextH = Math.round(sticky.clientHeight);
      if (nextW < 10 || nextH < 10) return;

      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextLanes = nextW < MOBILE_BREAKPOINT ? mobileLanes : desktopLanes;

      if (
        !force &&
        textures &&
        Math.abs(nextW - width) <= 2 &&
        Math.abs(nextH - height) <= 2 &&
        nextDpr === dpr &&
        nextLanes === lanes
      ) {
        return;
      }

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      lanes = nextLanes;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const laneH = height / lanes;
      mower = computeMowerMetrics(width, laneH);
      setMowerSize({
        width: mower.width,
        height: mower.height,
        anchorX: mower.anchorX,
        anchorY: mower.anchorY,
      });

      path = buildPath(width, height, lanes, mower);
      textures = {
        uncut: buildUncutTexture(width, height, dpr),
        cutLight: buildCutTexture(width, height, dpr, "light"),
        cutDark: buildCutTexture(width, height, dpr, "dark"),
      };
      clippings = [];
      render(performance.now());
    };

    rebuild(true);

    let trigger: ScrollTrigger | null = null;
    if (!reduce) {
      trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollProgress = self.progress;
          scheduleRender();
        },
        onRefresh: (self) => {
          scrollProgress = self.progress;
          scheduleRender();
        },
      });
    }

    const onResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        rebuild(false);
        ScrollTrigger.refresh();
      });
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(sticky);
    window.addEventListener("orientationchange", onResize);

    return () => {
      trigger?.kill();
      ro.disconnect();
      window.removeEventListener("orientationchange", onResize);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [desktopLanes, mobileLanes, holdFraction, reduce]);

  const outerHeight = reduce ? "100svh" : `calc(100svh + ${scrollLengthVh}vh)`;

  return (
    <section
      ref={rootRef}
      aria-label={ariaLabel ?? title}
      style={{ "--lawn-hero-h": outerHeight } as CSSProperties}
      className={cn(
        "relative w-full text-foreground",
        reduce ? "h-svh min-h-[34rem]" : "h-[var(--lawn-hero-h)]",
        className,
      )}
    >
      <div ref={stickyRef} className="sticky top-0 h-svh w-full overflow-hidden overflow-x-clip bg-[#22391d]">
        {/* Layer 1: HTML Canvas grass, stripes & grass clippings */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 block h-full w-full"
        />

        {/* Layer 2: Separate top-down mower layer */}
        <div
          ref={mowerRef}
          aria-hidden="true"
          style={{
            width: `${mowerSize.width}px`,
            height: `${mowerSize.height}px`,
            transformOrigin: `${mowerSize.anchorX}px ${mowerSize.anchorY}px`,
          }}
          className={cn(
            "pointer-events-none absolute left-0 top-0 z-10 will-change-transform",
            reduce && "hidden",
          )}
        >
          {mowerImageSrc ? (
            <img
              src={mowerImageSrc}
              alt=""
              draggable={false}
              className="block h-full w-full select-none object-contain drop-shadow-[0_10px_18px_rgba(9,18,10,0.45)]"
            />
          ) : (
            <LawnMowerSvg />
          )}
        </div>

        {/* Layer 3: Headline, CTAs & hint with soft translucent backing */}
        <div className="pointer-events-none relative z-20 flex h-full w-full flex-col items-center justify-between gap-[clamp(0.75rem,2svh,1.5rem)] px-[var(--gutter)] pb-[clamp(0.85rem,2.4svh,1.75rem)] pt-[clamp(4.75rem,10svh,6.5rem)]">
          <div aria-hidden="true" className="min-h-0 flex-1" />

          <div
            ref={cardRef}
            style={reduce ? undefined : { opacity: 0, pointerEvents: "none" }}
            className="mx-auto flex w-full max-w-[min(100%,54rem)] shrink-0 flex-col items-center px-[clamp(1rem,3vw,2rem)] py-[clamp(0.75rem,2vw,1.5rem)] text-center text-[#f6f4ef] [text-shadow:0_2px_20px_rgba(12,24,14,0.65)] will-change-[opacity,transform]"
          >
            {eyebrow && (
              <ColorBlockReveal
                flow
                direction="right"
                colorClassName="bg-current"
                delay={reduce ? 0 : introDelay + 0.05}
                inViewMargin="0px"
                className="mb-[clamp(0.65rem,1.4vw,1.1rem)] w-fit max-w-full"
              >
                <p className="text-[length:var(--text-label)] font-medium uppercase leading-[1.2] tracking-[var(--label-tracking)] text-[#f6f4ef]/85">
                  {eyebrow}
                </p>
              </ColorBlockReveal>
            )}

            {title && (
              <JetexTitle
                as="h1"
                heavy={title}
                serif={serifTitle}
                align="center"
                delay={reduce ? 0 : introDelay + 0.16}
                inViewMargin="0px"
                className="text-balance text-[length:calc(var(--text-display)*0.96)] leading-[0.88]"
              />
            )}

            {(primaryButton || secondaryButton) && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EXPO_OUT, delay: reduce ? 0 : introDelay + 0.36 }}
                className="mt-[clamp(1.1rem,2.4vw,2.15rem)] flex flex-wrap items-center justify-center gap-3"
              >
                {primaryButton && (
                  <CharacterStaggerButton unstyled text={primaryButton.text} href={primaryButton.href} className="btn-primary" />
                )}
                {secondaryButton && (
                  <CharacterStaggerButton unstyled text={secondaryButton.text} href={secondaryButton.href} className="btn-secondary bg-black/25 text-[#f6f4ef] backdrop-blur-sm" />
                )}
              </motion.div>
            )}
          </div>

          <div className="pointer-events-none flex min-h-0 w-full shrink-0 flex-1 flex-col items-center justify-end gap-2">
            {!reduce && scrollHint && (
              <div
                ref={hintRef}
                aria-hidden="true"
                className="flex items-center gap-1.5 rounded-full bg-background/82 px-3.5 py-1.5 text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] backdrop-blur-sm will-change-[opacity,transform]"
              >
                <span>{scrollHint}</span>
                <ChevronDown className="size-3.5 stroke-[2]" />
              </div>
            )}

            {tagline && (
              <motion.p
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.85, ease: EXPO_OUT, delay: reduce ? 0 : introDelay + 0.48 }}
                className="max-w-[44rem] rounded-full bg-background/72 px-4 py-1.5 text-balance text-center text-[length:var(--text-label)] font-medium uppercase leading-[1.35] tracking-[var(--label-tracking)] text-foreground/85 backdrop-blur-sm"
              >
                {tagline}
              </motion.p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroLawnMower;
