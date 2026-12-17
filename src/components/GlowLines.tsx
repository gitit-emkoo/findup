"use client";

import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
/** 불꽃 입자 감속(초당 지수). 도달 거리 ≈ 초기속도 / DRAG */
const DRAG = 1.9;
const MAX_SPARKS = 700;
/** 만난 뒤 실타래가 감기는 양 (클수록 더 많이 엉킨다) */
const TANGLE_TURNS = 2.4;

type Tone = { halo: string; core: string };
/** 스타트업: 오른쪽 위에서 내려오는 주황 빛 */
const ORANGE: Tone = { halo: "255, 109, 36", core: "255, 216, 188" };
/** 개인 투자자: 왼쪽 아래에서 올라오는 네이비 빛 (검은 배경에서 보이도록 밝힌 네이비) */
const NAVY: Tone = { halo: "52, 88, 228", core: "178, 200, 255" };
const NAVY_SPARK = "110, 146, 255";
const WARM_WHITE = "255, 240, 226";

type Point = { x: number; y: number };
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  rgb: string;
  gravity: number;
};
type Ring = { x: number; y: number; r: number; speed: number; life: number; max: number; rgb: string };
type Burst = {
  at: number;
  x: number;
  y: number;
  count: number;
  reach: number;
  rgb: string | null;
  big: boolean;
};
type Twinkle = {
  x: number;
  y: number;
  dist: number;
  phase: number;
  speed: number;
  size: number;
  rgb: string;
};

/** 마지막 불꽃놀이에서 화면 곳곳에 터지는 위치 (뷰포트 비율) */
const FINALE_SPOTS: [number, number][] = [
  [0.16, 0.24],
  [0.84, 0.2],
  [0.3, 0.7],
  [0.72, 0.74],
  [0.5, 0.15],
  [0.1, 0.58],
  [0.9, 0.54],
  [0.5, 0.86],
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const clamp01 = (n: number) => clamp(n, 0, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgba = (rgb: string, alpha: number) => `rgba(${rgb}, ${clamp01(alpha).toFixed(3)})`;

/**
 * 스크롤 스토리 배경.
 * 주황 빛줄기(스타트업)와 네이비 빛줄기(개인 투자자)가 구불거리며 다가와
 * #how 섹션에서 만나 그 자리에서 털실처럼 엉킨다. 이어서 꼬리가 사라지고
 * 엉킨 자리가 빛나는 핵이 되었다가 투명한 격자 지구본으로 바뀌고,
 * #programs 이후에는 지구본에서 빛·파동·광선이 바깥으로 퍼지고,
 * #apply 섹션에서 불꽃처럼 화면 전체로 터진다.
 */
export default function GlowLines() {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    if (!back || !front) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bctx = back.getContext("2d");
    const fctx = front.getContext("2d");
    if (!bctx || !fctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let amp = 60;
    let ballR = 100;
    /** 실타래 크기 배율 — 핵으로 뭉칠 때 줄어든다 */
    let tangleScale = 1;
    let raf = 0;
    let last = performance.now();
    let time = 0;

    /** 0→1: 두 선이 만나기까지, 1→2: 만난 뒤 엉키는 구간 */
    let journey = 0;
    let met = false;
    let meetFlash = 0;

    /** programs → apply 구간: 지구본에서 빛이 바깥으로 퍼지는 정도 0~1 */
    let radiate = 0;

    let finaleFired = false;
    let finaleLevel = 0;
    let finaleSpread = 0;
    let screenFlash = 0;
    let nextAmbient = 0;
    let frontUsed = false;

    const sparks: Spark[] = [];
    const rings: Ring[] = [];
    const queue: Burst[] = [];
    const twinkles: Twinkle[] = Array.from({ length: 90 }, () => {
      const x = Math.random();
      const y = Math.random();
      const pick = Math.random();
      return {
        x,
        y,
        dist: Math.min(1, Math.hypot(x - 0.5, y - 0.5) / 0.7),
        phase: Math.random() * TAU,
        speed: 0.8 + Math.random() * 2.2,
        size: 0.8 + Math.random() * 1.5,
        rgb: pick < 0.45 ? ORANGE.halo : pick < 0.8 ? NAVY_SPARK : WARM_WHITE,
      };
    });

    const resize = () => {
      const w = back.clientWidth;
      const h = back.clientHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.75);
      if (w === W && h === H && nextDpr === dpr) return;
      W = w;
      H = h;
      dpr = nextDpr;
      amp = clamp(Math.min(W, H) * 0.09, 30, 96);
      ballR = clamp(Math.min(W, H) * 0.15, 64, 140);
      for (const canvas of [back, front]) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
    };

    /** 오른쪽 위(s=0) → 왼쪽 아래(s=1) 대각선 위의 구불거리는 점. 화면 중앙이 s=0.5 */
    const pointOn = (s: number, side: 1 | -1): Point => {
      const ax = W * 1.06;
      const ay = -H * 0.08;
      const dx = -W * 1.12;
      const dy = H * 1.16;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const dist = Math.abs(s - 0.5);
      // 중앙에서는 진폭이 0이 되어 두 선이 정확히 만난다
      const envelope = smoothstep(0, 0.16, dist);
      const a = TAU * 3 * s - time * 0.55;
      const b = TAU * 7.5 * s + time * 0.9;
      const wave =
        side === 1
          ? 0.68 * Math.sin(a) + 0.32 * Math.sin(b)
          : -0.68 * Math.sin(a) + 0.32 * Math.sin(b + 1.7);
      const offset = amp * envelope * wave;

      return { x: ax + dx * s + nx * offset, y: ay + dy * s + ny * offset };
    };

    /**
     * 만난 뒤의 실타래. 선은 서로를 지나치지 않고, 만난 자리(화면 중앙)에서
     * 반지름이 불규칙하게 변하는 고리를 그리며 서로 반대 방향으로 감긴다.
     * u=0은 만난 점, u가 커질수록 더 많이 감긴다.
     */
    const tanglePoint = (u: number, side: 1 | -1): Point => {
      const w = u * TAU;
      const grow = smoothstep(0, 0.1, u);
      const drift = time * 0.16;
      const angle =
        side * 2.6 * w + 0.9 * Math.sin(1.9 * w + (side === 1 ? 0.4 : 2.3)) + drift * side;
      const size = ballR * tangleScale;
      const radius =
        size *
        grow *
        (0.12 + 0.88 * (0.5 + 0.5 * Math.sin(3.7 * w + (side === 1 ? 1.1 : 4.0) + drift)));
      const wobble = size * 0.1 * grow * Math.sin(8.3 * w + (side === 1 ? 0.7 : 2.9));
      return {
        x: W / 2 + radius * Math.cos(angle) * 1.12 + wobble,
        y: H / 2 + radius * Math.sin(angle) * 0.92 - wobble * 0.6,
      };
    };

    /**
     * 꼬리에서 머리까지의 점들: 중앙까지 오는 길 + 만난 뒤 감긴 실타래.
     * from이 reach에 가까워질수록 꼬리가 실타래 쪽으로 빨려 들어가 사라진다.
     */
    const trace = (side: 1 | -1, from: number, reach: number, wind: number) => {
      const points: Point[] = [];
      const steps = Math.max(1, Math.ceil((reach - from) * 180));
      for (let i = 0; i <= steps; i++) {
        const along = lerp(from, reach, i / steps);
        points.push(pointOn(side === 1 ? along : 1 - along, side));
      }
      if (wind > 0) {
        const loops = Math.ceil(wind * 220);
        for (let i = 1; i <= loops; i++) {
          points.push(tanglePoint((wind * i) / loops, side));
        }
      }
      return points;
    };

    const strokeGlow = (
      ctx: CanvasRenderingContext2D,
      points: Point[],
      tone: Tone,
      tail: Point,
      head: Point,
      alpha: number,
      /** 꼬리 쪽 밝기 (0.2 = 꼬리로 갈수록 흐림, 1 = 전체가 같은 밝기) */
      tailDim: number,
    ) => {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);

      const paint = (rgb: string, width: number, a: number) => {
        const gradient = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        gradient.addColorStop(0, rgba(rgb, a * tailDim));
        gradient.addColorStop(0.55, rgba(rgb, a * lerp(0.8, 1, tailDim)));
        gradient.addColorStop(1, rgba(rgb, a));
        ctx.strokeStyle = gradient;
        ctx.lineWidth = width;
        ctx.stroke();
      };

      paint(tone.halo, 30, 0.035 * alpha);
      paint(tone.halo, 16, 0.07 * alpha);
      paint(tone.halo, 7, 0.2 * alpha);
      paint(tone.core, 2.2, 0.95 * alpha);
    };

    const glowDot = (
      ctx: CanvasRenderingContext2D,
      p: Point,
      rgb: string,
      radius: number,
      alpha: number,
    ) => {
      const r = Math.max(0, radius);
      if (!(r > 0)) return;
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      gradient.addColorStop(0, rgba("255, 255, 255", alpha));
      gradient.addColorStop(0.25, rgba(rgb, alpha * 0.7));
      gradient.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();
    };

    const drawLines = (
      ctx: CanvasRenderingContext2D,
      orange: Point[],
      navy: Point[],
      alpha: number,
      tailDim: number,
    ) => {
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const orangeHead = orange[orange.length - 1];
      const navyHead = navy[navy.length - 1];
      strokeGlow(ctx, orange, ORANGE, orange[0], orangeHead, alpha, tailDim);
      strokeGlow(ctx, navy, NAVY, navy[0], navyHead, alpha, tailDim);
      glowDot(ctx, orangeHead, ORANGE.halo, 22, 0.9 * alpha);
      glowDot(ctx, navyHead, NAVY.halo, 22, 0.9 * alpha);
    };

    /**
     * 투명하게 빛나는 격자 지구본. 경선·위선을 3D로 돌려 평면에 투영하고,
     * 뒤쪽 면은 흐리게 그려 속이 비치는 구처럼 보이게 한다.
     */
    const drawGlobe = (ctx: CanvasRenderingContext2D, radius: number, alpha: number) => {
      const cx = W / 2;
      const cy = H / 2;
      const r = Math.max(1, radius);
      const spin = time * 0.22;
      const tilt = -0.38;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const frontPath = new Path2D();
      const backPath = new Path2D();

      const project = (lat: number, lon: number) => {
        const ring = Math.cos(lat);
        const x = ring * Math.sin(lon + spin);
        const y = Math.sin(lat);
        const z = ring * Math.cos(lon + spin);
        return {
          x: cx + x * r,
          y: cy - (y * cosT - z * sinT) * r,
          z: y * sinT + z * cosT,
        };
      };

      const addCurve = (count: number, at: (i: number) => { x: number; y: number; z: number }) => {
        let prev = at(0);
        let current: Path2D | null = null;
        for (let i = 1; i <= count; i++) {
          const next = at(i);
          const path = prev.z + next.z >= 0 ? frontPath : backPath;
          if (path !== current) {
            path.moveTo(prev.x, prev.y);
            current = path;
          }
          path.lineTo(next.x, next.y);
          prev = next;
        }
      };

      for (let m = 0; m < 12; m++) {
        const lon = (m / 12) * TAU;
        addCurve(40, (i) => project(-Math.PI / 2 + (Math.PI * i) / 40, lon));
      }
      for (let p = 1; p <= 7; p++) {
        const lat = -Math.PI / 2 + (Math.PI * p) / 8;
        addCurve(56, (i) => project(lat, (TAU * i) / 56));
      }

      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // 구 바깥으로 번지는 빛
      const aura = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.5);
      aura.addColorStop(0, rgba(ORANGE.halo, 0));
      aura.addColorStop(0.3, rgba("255, 150, 90", 0.24 * alpha));
      aura.addColorStop(0.55, rgba(NAVY.halo, 0.14 * alpha));
      aura.addColorStop(1, rgba(NAVY.halo, 0));
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.5, 0, TAU);
      ctx.fill();

      // 유리 같은 구의 몸체
      const glass = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r);
      glass.addColorStop(0, rgba("255, 255, 255", 0.1 * alpha));
      glass.addColorStop(0.55, rgba(NAVY.halo, 0.05 * alpha));
      glass.addColorStop(1, rgba(NAVY_SPARK, 0.16 * alpha));
      ctx.fillStyle = glass;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.fill();

      // 격자: 오른쪽 위는 주황, 왼쪽 아래는 네이비
      const grid = ctx.createLinearGradient(cx + r, cy - r, cx - r, cy + r);
      grid.addColorStop(0, `rgb(${ORANGE.halo})`);
      grid.addColorStop(0.5, `rgb(${WARM_WHITE})`);
      grid.addColorStop(1, `rgb(${NAVY_SPARK})`);
      ctx.strokeStyle = grid;

      ctx.globalAlpha = 0.2 * alpha;
      ctx.lineWidth = 1;
      ctx.stroke(backPath);
      ctx.globalAlpha = 0.14 * alpha;
      ctx.lineWidth = 6;
      ctx.stroke(frontPath);
      ctx.globalAlpha = 0.85 * alpha;
      ctx.lineWidth = 1.3;
      ctx.stroke(frontPath);

      // 구의 윤곽
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.globalAlpha = 0.1 * alpha;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.globalAlpha = 0.8 * alpha;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const spawnBurst = (burst: Burst) => {
      const count = Math.min(burst.count, MAX_SPARKS - sparks.length);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * TAU;
        const speed = burst.reach * DRAG * (0.3 + 0.7 * Math.sqrt(Math.random()));
        const pick = Math.random();
        const rgb =
          pick < 0.18 ? WARM_WHITE : (burst.rgb ?? (pick < 0.6 ? ORANGE.halo : NAVY_SPARK));
        const max = burst.big ? 1.7 + Math.random() * 1.3 : 0.9 + Math.random() * 0.9;
        sparks.push({
          x: burst.x,
          y: burst.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: max,
          max,
          size: burst.big ? 1.4 + Math.random() * 1.4 : 1 + Math.random() * 1.1,
          rgb,
          gravity: burst.big ? 20 : 60,
        });
      }
      rings.push({
        x: burst.x,
        y: burst.y,
        r: 0,
        speed: burst.reach * 1.5,
        life: burst.big ? 1.5 : 1,
        max: burst.big ? 1.5 : 1,
        rgb: burst.rgb ?? ORANGE.halo,
      });
    };

    const launchFinale = () => {
      finaleFired = true;
      finaleSpread = 0;
      screenFlash = 1;
      queue.push({
        at: time,
        x: W / 2,
        y: H / 2,
        count: 170,
        reach: Math.hypot(W, H) * 0.5,
        rgb: null,
        big: true,
      });
      FINALE_SPOTS.forEach(([nx, ny], i) => {
        queue.push({
          at: time + 0.28 + i * 0.17,
          x: W * (nx + (Math.random() - 0.5) * 0.06),
          y: H * (ny + (Math.random() - 0.5) * 0.06),
          count: 56,
          reach: clamp(Math.min(W, H) * 0.2, 90, 190),
          rgb: i % 2 ? NAVY_SPARK : ORANGE.halo,
          big: false,
        });
      });
      nextAmbient = time + 2.6;
    };

    const frame = (now: number) => {
      raf = window.requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      resize();
      if (!W || !H) return;

      // --- 스크롤 위치 → 스토리 진행도 ---
      const scrollY = window.scrollY;
      const how = document.getElementById("how");
      let target = 0;
      if (how) {
        const rect = how.getBoundingClientRect();
        const howTop = rect.top + scrollY;
        const meetY = Math.max(1, howTop - H * 0.3);
        const endY = Math.max(meetY + 1, howTop + rect.height - H);
        target =
          scrollY <= meetY ? scrollY / meetY : 1 + clamp01((scrollY - meetY) / (endY - meetY));
      }
      journey += (target - journey) * (1 - Math.exp(-dt * 7));

      const t1 = clamp01(journey);
      const t2 = clamp01(journey - 1);
      // 중앙(0.5)까지만 다가오고, 그 뒤로는 지나치지 않고 제자리에서 감긴다
      const reach = lerp(0.12, 0.5, t1);

      // 만난 뒤(t2)의 순서: 엉킴 → 꼬리 사라짐 → 빛나는 핵으로 뭉침 → 지구본
      const wind = TANGLE_TURNS * clamp01(t2 / 0.45);
      const tailGone = smoothstep(0.3, 0.6, t2);
      const bloom = smoothstep(0.4, 0.7, t2);
      const collapse = smoothstep(0.5, 0.85, t2);
      const globe = smoothstep(0.66, 0.96, t2);
      tangleScale = 1 - 0.45 * collapse;
      const strandAlpha = 1 - collapse;

      // 두 선이 만나는 순간: 번쩍 + 작은 불꽃
      if (journey >= 0.995 && !met) {
        met = true;
        meetFlash = 1;
        queue.push({
          at: time,
          x: W / 2,
          y: H / 2,
          count: 44,
          reach: clamp(Math.min(W, H) * 0.22, 100, 200),
          rgb: null,
          big: false,
        });
      } else if (journey < 0.9) {
        met = false;
      }
      meetFlash *= Math.exp(-dt * 2.2);

      // programs부터 apply 직전까지: 지구본에서 빛이 점점 퍼짐
      const programs = document.getElementById("programs");
      const finale = document.getElementById("apply");
      let radiateTarget = 0;
      if (programs && globe > 0.55) {
        const pTop = programs.getBoundingClientRect().top + scrollY;
        const aTop = finale
          ? finale.getBoundingClientRect().top + scrollY
          : pTop + H * 2.4;
        const start = pTop - H * 0.55;
        const end = Math.max(start + 1, aTop - H * 0.45);
        radiateTarget = clamp01((scrollY - start) / (end - start));
      }
      radiate += (radiateTarget - radiate) * (1 - Math.exp(-dt * 5));

      // 마지막 CTA 섹션: 불꽃놀이
      let finaleOn = false;
      if (finale) {
        const rect = finale.getBoundingClientRect();
        finaleOn = rect.top < H * 0.66 && rect.bottom > H * 0.2;
        if (rect.top > H) finaleFired = false;
      }
      if (finaleOn && !finaleFired) launchFinale();
      if (finaleOn && finaleFired && time >= nextAmbient) {
        queue.push({
          at: time,
          x: W * (0.12 + Math.random() * 0.76),
          y: H * (0.14 + Math.random() * 0.6),
          count: 34,
          reach: clamp(Math.min(W, H) * 0.14, 70, 130),
          rgb: Math.random() < 0.5 ? ORANGE.halo : NAVY_SPARK,
          big: false,
        });
        nextAmbient = time + 1.8 + Math.random() * 1.6;
      }
      finaleLevel += ((finaleOn ? 1 : 0) - finaleLevel) * (1 - Math.exp(-dt * 1.6));
      if (finaleOn) finaleSpread = Math.min(1.3, finaleSpread + dt * 0.75);
      // 방사 구간에서도 반짝임이 지구본에서 바깥으로 퍼지게
      const spreadTarget = Math.max(finaleSpread, radiate * 1.05);
      if (spreadTarget > finaleSpread) finaleSpread = spreadTarget;
      screenFlash *= Math.exp(-dt * 2.4);

      for (let i = queue.length - 1; i >= 0; i--) {
        if (time >= queue[i].at) {
          spawnBurst(queue[i]);
          queue.splice(i, 1);
        }
      }

      // --- 뒤 레이어: 빛줄기 → 핵 → 지구본 ---
      const from = reach * tailGone;
      const orange = trace(1, from, reach, wind);
      const navy = trace(-1, from, reach, wind);
      const lineAlpha = (1 + finaleLevel * 0.2) * strandAlpha;
      const tailDim = lerp(0.2, 1, tailGone);
      const center = { x: W / 2, y: H / 2 };

      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      if (lineAlpha > 0.01) drawLines(bctx, orange, navy, lineAlpha, tailDim);

      // 핵: 엉킨 실타래를 덮을 만큼 밝아졌다가, 지구본이 생기면 그 중심의 빛으로 남는다
      const near = smoothstep(0.84, 1, t1);
      if (near > 0.01) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.4);
        const core = bloom * (1 - 0.4 * globe);
        const strength =
          near * (0.5 + 0.2 * pulse) + core * 0.75 + meetFlash * 0.9 + finaleLevel * 0.3;
        const radius = Math.max(
          1,
          50 + 26 * pulse + ballR * (0.9 * bloom - 0.35 * globe) + 150 * meetFlash,
        );
        const gradient = bctx.createRadialGradient(
          center.x,
          center.y,
          0,
          center.x,
          center.y,
          radius,
        );
        gradient.addColorStop(0, rgba("255, 255, 255", strength));
        gradient.addColorStop(0.18, rgba(WARM_WHITE, 0.75 * strength));
        gradient.addColorStop(0.45, rgba(ORANGE.halo, 0.4 * strength));
        gradient.addColorStop(0.75, rgba(NAVY.halo, 0.18 * strength));
        gradient.addColorStop(1, rgba(NAVY.halo, 0));
        bctx.fillStyle = gradient;
        bctx.beginPath();
        bctx.arc(center.x, center.y, radius, 0, TAU);
        bctx.fill();
      }

      let globeRadius = 0;
      if (globe > 0.01) {
        globeRadius =
          ballR * 1.3 * lerp(0.5, 1, easeOut(globe)) * (1 + 0.12 * finaleLevel + 0.08 * radiate);
        drawGlobe(bctx, globeRadius, globe);

        // 지구본에서 바깥으로 퍼지는 빛 (programs 이후)
        if (radiate > 0.01) {
          bctx.globalCompositeOperation = "lighter";
          const maxReach = Math.hypot(W, H) * 0.62;
          const auraR = globeRadius + maxReach * easeOut(radiate);

          const aura = bctx.createRadialGradient(
            center.x,
            center.y,
            globeRadius * 0.55,
            center.x,
            center.y,
            auraR,
          );
          aura.addColorStop(0, rgba(WARM_WHITE, 0.14 * radiate));
          aura.addColorStop(0.18, rgba(ORANGE.halo, 0.16 * radiate));
          aura.addColorStop(0.45, rgba(NAVY.halo, 0.1 * radiate));
          aura.addColorStop(1, rgba(NAVY.halo, 0));
          bctx.fillStyle = aura;
          bctx.beginPath();
          bctx.arc(center.x, center.y, auraR, 0, TAU);
          bctx.fill();

          // 파동처럼 퍼지는 동심원
          bctx.lineCap = "round";
          for (let i = 0; i < 5; i++) {
            const wave = (time * 0.12 + i * 0.2) % 1;
            const wr = globeRadius + wave * maxReach * (0.35 + 0.65 * radiate);
            const fade = (1 - wave) * radiate * (0.55 + 0.45 * Math.sin(time * 1.4 + i));
            if (fade < 0.02) continue;
            bctx.beginPath();
            bctx.arc(center.x, center.y, wr, 0, TAU);
            bctx.strokeStyle = rgba(i % 2 ? ORANGE.halo : NAVY_SPARK, fade * 0.08);
            bctx.lineWidth = 14;
            bctx.stroke();
            bctx.strokeStyle = rgba(i % 2 ? ORANGE.halo : NAVY_SPARK, fade * 0.45);
            bctx.lineWidth = 1.4;
            bctx.stroke();
          }

          // 얇은 빛줄기(광선)가 지구본에서 바깥으로
          const rayCount = 10;
          for (let i = 0; i < rayCount; i++) {
            const ang = (TAU * i) / rayCount + time * 0.08;
            const len = globeRadius + maxReach * 0.55 * radiate;
            const x2 = center.x + Math.cos(ang) * len;
            const y2 = center.y + Math.sin(ang) * len;
            const grad = bctx.createLinearGradient(center.x, center.y, x2, y2);
            const rgb = i % 2 ? ORANGE.halo : NAVY_SPARK;
            grad.addColorStop(0, rgba(rgb, 0.28 * radiate));
            grad.addColorStop(0.35, rgba(rgb, 0.1 * radiate));
            grad.addColorStop(1, rgba(rgb, 0));
            bctx.strokeStyle = grad;
            bctx.lineWidth = 2;
            bctx.beginPath();
            bctx.moveTo(
              center.x + Math.cos(ang) * globeRadius * 0.85,
              center.y + Math.sin(ang) * globeRadius * 0.85,
            );
            bctx.lineTo(x2, y2);
            bctx.stroke();
          }
          bctx.globalCompositeOperation = "source-over";
        }
      }

      // --- 앞 레이어: 히어로 위의 빛줄기 + 방사 반짝임 + 불꽃 ---
      const hero = document.getElementById("top");
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      const needFront =
        heroBottom > 0 ||
        sparks.length > 0 ||
        rings.length > 0 ||
        screenFlash > 0.01 ||
        finaleLevel > 0.01 ||
        radiate > 0.02;

      if (needFront || frontUsed) {
        fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        fctx.clearRect(0, 0, W, H);
      }
      frontUsed = needFront;
      if (!needFront) return;

      // 히어로 사진이 뒤 레이어를 가리므로, 히어로 영역에서만 앞 레이어에 다시 그린다
      if (heroBottom > 0) {
        fctx.save();
        fctx.beginPath();
        fctx.rect(0, 0, W, Math.min(H, heroBottom));
        fctx.clip();
        if (lineAlpha > 0.01) drawLines(fctx, orange, navy, lineAlpha, tailDim);
        fctx.restore();
      }

      fctx.globalCompositeOperation = "lighter";
      fctx.lineCap = "round";

      if (screenFlash > 0.01) {
        const radius = Math.hypot(W, H) * 0.75;
        const gradient = fctx.createRadialGradient(
          center.x,
          center.y,
          0,
          center.x,
          center.y,
          radius,
        );
        gradient.addColorStop(0, rgba("255, 226, 200", 0.3 * screenFlash));
        gradient.addColorStop(0.4, rgba(ORANGE.halo, 0.12 * screenFlash));
        gradient.addColorStop(1, rgba(ORANGE.halo, 0));
        fctx.fillStyle = gradient;
        fctx.fillRect(0, 0, W, H);
      }

      // 지구본/불꽃에서 바깥으로 퍼지는 반짝임
      const twinkleStrength = Math.max(finaleLevel, radiate * 0.85);
      if (twinkleStrength > 0.01) {
        for (const tw of twinkles) {
          const reveal = smoothstep(tw.dist, tw.dist + 0.14, finaleSpread);
          if (reveal <= 0) continue;
          const blink = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * tw.speed + tw.phase));
          const alpha = twinkleStrength * reveal * blink * 0.8;
          const x = tw.x * W;
          const y = tw.y * H;
          fctx.fillStyle = rgba(tw.rgb, alpha * 0.18);
          fctx.beginPath();
          fctx.arc(x, y, tw.size * 3.2, 0, TAU);
          fctx.fill();
          fctx.fillStyle = rgba(tw.rgb, alpha);
          fctx.beginPath();
          fctx.arc(x, y, tw.size, 0, TAU);
          fctx.fill();
        }
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.life -= dt;
        if (ring.life <= 0) {
          rings[i] = rings[rings.length - 1];
          rings.pop();
          continue;
        }
        ring.r += ring.speed * dt;
        ring.speed *= Math.exp(-dt * 1.2);
        const r = Math.max(0, ring.r);
        if (!(r > 0)) continue;
        const k = ring.life / ring.max;
        fctx.beginPath();
        fctx.arc(ring.x, ring.y, r, 0, TAU);
        fctx.strokeStyle = rgba(ring.rgb, k * 0.1);
        fctx.lineWidth = 18;
        fctx.stroke();
        fctx.strokeStyle = rgba(ring.rgb, k * 0.55);
        fctx.lineWidth = 1.6;
        fctx.stroke();
      }

      const decay = Math.exp(-DRAG * dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life -= dt;
        if (spark.life <= 0) {
          sparks[i] = sparks[sparks.length - 1];
          sparks.pop();
          continue;
        }
        spark.vx *= decay;
        spark.vy = spark.vy * decay + spark.gravity * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;

        const k = spark.life / spark.max;
        const flicker = k < 0.35 ? 0.55 + 0.45 * Math.sin(time * 34 + i) : 1;
        const alpha = Math.min(1, k * 1.4) * flicker;
        fctx.beginPath();
        fctx.moveTo(spark.x - spark.vx * 0.05, spark.y - spark.vy * 0.05);
        fctx.lineTo(spark.x, spark.y);
        fctx.strokeStyle = rgba(spark.rgb, alpha * 0.22);
        fctx.lineWidth = spark.size * 3.2;
        fctx.stroke();
        fctx.strokeStyle = rgba(spark.rgb, alpha);
        fctx.lineWidth = spark.size;
        fctx.stroke();
      }
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <canvas ref={backRef} className="glow-lines glow-lines-back" aria-hidden="true" />
      <canvas ref={frontRef} className="glow-lines glow-lines-front" aria-hidden="true" />
    </>
  );
}
