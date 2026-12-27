import React, { useEffect, useRef } from 'react';
import { IMAGES } from '../../data/seedData';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: 'gold' | 'emerald' | 'ivory';
};

type TrailPoint = {
  x: number;
  y: number;
  life: number;
};

type VeilConfig = {
  yRatio: number;
  width: number;
  amp: number;
  freq: number;
  speed: number;
  phase: number;
  angle: number;
  lightFill: [string, string, string];
  darkFill: [string, string, string];
  lightBorder: string;
  darkBorder: string;
  driftFactor: number;
};

const VEILS: VeilConfig[] = [
  {
    yRatio: 0.28,
    width: 195,
    amp: 48,
    freq: 0.0023,
    speed: 0.65,
    phase: 0.2,
    angle: -0.09,
    lightFill: ['rgba(27,67,50,0.03)', 'rgba(82,183,136,0.14)', 'rgba(27,67,50,0.04)'],
    darkFill: ['rgba(82,183,136,0.03)', 'rgba(82,183,136,0.15)', 'rgba(230,201,148,0.05)'],
    lightBorder: 'rgba(198,158,86,0.5)',
    darkBorder: 'rgba(230,201,148,0.48)',
    driftFactor: 1.0,
  },
  {
    yRatio: 0.58,
    width: 225,
    amp: 58,
    freq: 0.0019,
    speed: 0.5,
    phase: 2.1,
    angle: 0.075,
    lightFill: ['rgba(230,201,148,0.06)', 'rgba(230,201,148,0.22)', 'rgba(198,158,86,0.05)'],
    darkFill: ['rgba(230,201,148,0.03)', 'rgba(230,201,148,0.14)', 'rgba(82,183,136,0.04)'],
    lightBorder: 'rgba(27,67,50,0.34)',
    darkBorder: 'rgba(116,198,157,0.42)',
    driftFactor: 1.3,
  },
  {
    yRatio: 0.82,
    width: 155,
    amp: 38,
    freq: 0.0028,
    speed: 0.78,
    phase: 4.4,
    angle: -0.05,
    lightFill: ['rgba(244,238,225,0.1)', 'rgba(255,252,245,0.42)', 'rgba(27,67,50,0.07)'],
    darkFill: ['rgba(27,67,50,0.08)', 'rgba(116,198,157,0.11)', 'rgba(230,201,148,0.07)'],
    lightBorder: 'rgba(198,158,86,0.42)',
    darkBorder: 'rgba(230,201,148,0.38)',
    driftFactor: 0.85,
  },
];

export const DupattaVeilBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();

    // Smooth cursor state + velocity for wind push on the silk dupatta
    const pointer = {
      x: -999,
      y: -999,
      targetX: -999,
      targetY: -999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const particles: Particle[] = [];
    const trail: TrailPoint[] = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;

      if (!pointer.active) {
        pointer.x = nx;
        pointer.y = ny;
        pointer.active = true;
      }

      pointer.vx = Math.max(-45, Math.min(45, (nx - pointer.targetX) * 0.65));
      pointer.vy = Math.max(-45, Math.min(45, (ny - pointer.targetY) * 0.65));
      pointer.targetX = nx;
      pointer.targetY = ny;

      if (e.pointerType !== 'touch') {
        trail.push({ x: nx, y: ny, life: 1 });
        if (trail.length > 26) trail.shift();

        // Spawn delicate floating zari sparkles along cursor breeze
        if (Math.random() < 0.62 && particles.length < 70) {
          const palette: Particle['hue'][] = ['gold', 'gold', 'emerald', 'ivory'];
          particles.push({
            x: nx + (Math.random() - 0.5) * 18,
            y: ny + (Math.random() - 0.5) * 18,
            vx: pointer.vx * 0.08 + (Math.random() - 0.5) * 0.7,
            vy: pointer.vy * 0.05 - 0.35 - Math.random() * 0.6,
            size: 1.4 + Math.random() * 2.4,
            life: 1,
            maxLife: 0.9 + Math.random() * 0.8,
            hue: palette[Math.floor(Math.random() * palette.length)],
          });
        }
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    const drawVeil = (veil: VeilConfig, t: number, isDark: boolean) => {
      const steps = Math.max(42, Math.round(w / 22));
      const pad = 110;
      const span = w + pad * 2;
      const topPts: Array<{ x: number; y: number }> = [];
      const botPts: Array<{ x: number; y: number }> = [];

      const baseCenterY = h * veil.yRatio;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -pad + u * span;

        // Flowing organic breeze wave simulating lightweight flying organza
        const wave1 = Math.sin(x * veil.freq + t * veil.speed + veil.phase) * veil.amp;
        const wave2 =
          Math.cos(x * veil.freq * 1.85 - t * veil.speed * 0.72 + veil.phase * 1.4) *
          (veil.amp * 0.42);
        const tilt = (u - 0.5) * w * veil.angle;

        // Dynamic cloth thickness (folds narrow & billow gracefully)
        const fold =
          veil.width *
          (0.62 + 0.38 * Math.sin(x * veil.freq * 1.3 + t * veil.speed * 0.8 + veil.phase * 0.9));

        // Interactive cursor wind deflection
        let pushY = 0;
        let billow = 0;
        if (pointer.active) {
          const dx = x - pointer.x;
          const approxY = baseCenterY + wave1 + wave2 + tilt;
          const dy = approxY - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = 250;
          if (distSq < radius * radius) {
            const influence = Math.pow(1 - Math.sqrt(distSq) / radius, 2);
            const sign = dy >= 0 ? 1 : -1;
            pushY =
              (sign * 34 + pointer.vy * 1.9) * influence * veil.driftFactor;
            billow = (28 + Math.abs(pointer.vx) * 1.1) * influence;
          }
        }

        const centerY = baseCenterY + wave1 + wave2 + tilt + pushY;
        const half = (fold + billow) * 0.5;
        const twist = Math.sin(x * 0.006 + t * 0.9 + veil.phase) * 14;

        topPts.push({ x, y: centerY - half + twist * 0.35 });
        botPts.push({ x, y: centerY + half - twist * 0.25 });
      }

      // Main translucent organza ribbon fill
      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i < topPts.length; i++) {
        ctx.lineTo(topPts[i].x, topPts[i].y);
      }
      for (let i = botPts.length - 1; i >= 0; i--) {
        ctx.lineTo(botPts[i].x, botPts[i].y);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseCenterY - veil.width, w, baseCenterY + veil.width);
      const stops = isDark ? veil.darkFill : veil.lightFill;
      grad.addColorStop(0, stops[0]);
      grad.addColorStop(0.5, stops[1]);
      grad.addColorStop(1, stops[2]);
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate woven zari highlight fold down the center spine
      ctx.beginPath();
      for (let i = 0; i < topPts.length; i++) {
        const mx = topPts[i].x;
        const my = topPts[i].y + (botPts[i].y - topPts[i].y) * 0.42;
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.strokeStyle = isDark ? 'rgba(230,201,148,0.12)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Fine shimmering zari borders along top & bottom edges of the dupatta
      const borderColor = isDark ? veil.darkBorder : veil.lightBorder;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      topPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      ctx.beginPath();
      botPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Subtle embroidered golden scalloped dash trim just inside bottom edge
      ctx.save();
      ctx.setLineDash([3, 14]);
      ctx.strokeStyle = isDark ? 'rgba(230,201,148,0.34)' : 'rgba(198,158,86,0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      botPts.forEach((p, idx) =>
        idx === 0 ? ctx.moveTo(p.x, p.y - 8) : ctx.lineTo(p.x, p.y - 8)
      );
      ctx.stroke();
      ctx.restore();

      // Tiny scattered zari buti dots inside the sheer fabric
      ctx.fillStyle = isDark ? 'rgba(230,201,148,0.28)' : 'rgba(198,158,86,0.36)';
      for (let i = 3; i < topPts.length - 2; i += 6) {
        const bx = topPts[i].x;
        const by = topPts[i].y + (botPts[i].y - topPts[i].y) * ((i % 12 === 3) ? 0.3 : 0.72);
        ctx.beginPath();
        ctx.arc(bx, by, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawCursorRibbon = (isDark: boolean) => {
      if (trail.length > 2) {
        ctx.save();
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const alpha = curr.life * (isDark ? 0.48 : 0.42);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = isDark
            ? `rgba(230,201,148,${alpha})`
            : `rgba(27,67,50,${alpha * 0.75})`;
          ctx.lineWidth = Math.max(0.8, curr.life * 6.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
      }

      if (pointer.active) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          120
        );
        if (isDark) {
          halo.addColorStop(0, 'rgba(230,201,148,0.16)');
          halo.addColorStop(0.5, 'rgba(82,183,136,0.08)');
          halo.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          halo.addColorStop(0, 'rgba(230,201,148,0.22)');
          halo.addColorStop(0.55, 'rgba(27,67,50,0.06)');
          halo.addColorStop(1, 'rgba(255,255,255,0)');
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 120, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;
      const isDark = document.documentElement.classList.contains('dark');

      // Smooth cursor easing
      pointer.x += (pointer.targetX - pointer.x) * 0.14;
      pointer.y += (pointer.targetY - pointer.y) * 0.14;
      pointer.vx *= 0.9;
      pointer.vy *= 0.9;

      ctx.clearRect(0, 0, w, h);

      // Draw all 3 flowing dupatta / veil layers
      VEILS.forEach((veil) => drawVeil(veil, reducedMotion ? 0 : t, isDark));

      // Draw silk cursor breeze trail & glow
      if (!reducedMotion) {
        drawCursorRibbon(isDark);
      }

      // Decay trail points
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= dt * 2.4;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      // Update & draw floating golden zari dust motes
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.life -= dt / p.maxLife;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const a = Math.sin(p.life * Math.PI);
        ctx.fillStyle =
          p.hue === 'gold'
            ? `rgba(218,180,104,${a * 0.78})`
            : p.hue === 'emerald'
            ? isDark
              ? `rgba(116,198,157,${a * 0.65})`
              : `rgba(27,67,50,${a * 0.45})`
            : isDark
            ? `rgba(255,252,245,${a * 0.55})`
            : `rgba(255,255,255,${a * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + 0.5 * a), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
    >
      {/* Subtle Semi-Transparent Couture Drape Photo Wash */}
      <img
        src={IMAGES.heroLehenga}
        alt=""
        className="w-full h-full object-cover object-[center_20%] opacity-[0.11] dark:opacity-[0.13] scale-[1.06] blur-[2px] saturate-90"
      />

      {/* Soft Radial Vignette matching Ivory / Obsidian theme */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(250,249,246,0.42)_0%,rgba(250,249,246,0.88)_85%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(14,17,15,0.45)_0%,rgba(14,17,15,0.92)_85%)]" />

      {/* Real-Time Interactive Flowing Dupatta / Veil Silk Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
