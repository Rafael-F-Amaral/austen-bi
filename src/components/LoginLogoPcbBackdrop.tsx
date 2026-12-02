/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len: number;
  start: number;
}

interface Polyline {
  pts: [number, number][];
  segs: Segment[];
  total: number;
}

interface PcbRoute {
  poly: Polyline;
  speed: number;
  cycle: number;
  phase: number;
  isPrimary: boolean;
  endsInVia?: number;
}

interface ViaPoint {
  x: number;
  y: number;
}

const ACCENT_HEX = '#6366F1';

function hexRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function buildPolyline(pts: [number, number][]): Polyline {
  const segs: Segment[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const len = Math.hypot(dx, dy);
    if (len > 0.001) {
      segs.push({
        x1: pts[i][0],
        y1: pts[i][1],
        x2: pts[i + 1][0],
        y2: pts[i + 1][1],
        len,
        start: total,
      });
      total += len;
    }
  }
  return { pts, segs, total };
}

function samplePolyline(poly: Polyline, dist: number): [number, number] {
  const d = Math.max(0, Math.min(poly.total, dist));
  for (let i = 0; i < poly.segs.length; i++) {
    const s = poly.segs[i];
    if (d <= s.start + s.len || i === poly.segs.length - 1) {
      const u = s.len > 0 ? (d - s.start) / s.len : 0;
      return [s.x1 + (s.x2 - s.x1) * u, s.y1 + (s.y2 - s.y1) * u];
    }
  }
  return poly.pts[0];
}

/**
 * Desenha um feixe luminoso contínuo com cauda em degradê suave,
 * sem pontos rígidos ou efeitos de fliperama.
 */
function strokeSoftBeamOnPoly(
  ctx: CanvasRenderingContext2D,
  poly: Polyline,
  headDist: number,
  tailLen: number,
  color: string,
  width: number,
  maxAlpha: number,
): void {
  const startD = Math.max(0, headDist - tailLen);
  const endD = Math.min(poly.total, headDist);
  if (endD <= startD) return;

  const steps = 14;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < steps; i++) {
    const d0 = startD + ((endD - startD) * i) / steps;
    const d1 = startD + ((endD - startD) * (i + 1)) / steps;
    const p0 = samplePolyline(poly, d0);
    const p1 = samplePolyline(poly, d1);
    const frac = (i + 1) / steps;
    // Atenuação suave quadrática para criar um rastro difuso orgânico
    ctx.strokeStyle = hexRgba(color, maxAlpha * Math.pow(frac, 1.8));
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();
  }
  ctx.restore();
}

function setupPcbScene(w: number, h: number): { routes: PcbRoute[]; vias: ViaPoint[] } {
  const cx = w / 2;
  const cy = h / 2;
  const kw = Math.min(w * 0.21, 115);
  const kh = Math.min(h * 0.21, 38);

  const availBand = Math.max(24, h * 0.5 - kh - 14);
  const laneStep = Math.min(13, availBand / 3.4);
  const pairGap = Math.min(4.2, laneStep * 0.34);
  const elbowPad = Math.min(w * 0.05, 22);

  const routes: PcbRoute[] = [];
  const vias: ViaPoint[] = [];

  ([-1, 1] as const).forEach((dir, dirIdx) => {
    for (let lane = 0; lane < 4; lane++) {
      for (let p = 0; p < 2; p++) {
        const off = lane * laneStep + p * pairGap;
        const yEdge = cy + dir * (12 + off * 0.52);
        const yMid = cy + dir * (kh + 8 + off);
        const shift = Math.abs(yMid - yEdge);

        const pts: [number, number][] = [
          [0, yEdge],
          [Math.max(10, cx - kw - shift - elbowPad), yEdge],
          [cx - kw - elbowPad, yMid],
        ];

        if (lane === 1) {
          let mx = cx - 34;
          pts.push([mx, yMid]);
          for (let m = 0; m < 4; m++) {
            const amp = (m % 2 === 0 ? 1 : -1) * 4.2 * dir;
            pts.push([mx + 3.5, yMid + amp], [mx + 10.5, yMid + amp], [mx + 14, yMid]);
            mx += 16;
          }
        }

        pts.push(
          [cx + kw + elbowPad, yMid],
          [Math.min(w - 10, cx + kw + shift + elbowPad), yEdge],
          [w, yEdge],
        );

        const poly = buildPolyline(pts);
        // Ciclo longo e espaçado: a trilha fica em repouso na maior parte do tempo
        const cycle = poly.total * 2.8 + 260;
        routes.push({
          poly,
          // Velocidade reduzida pela metade: movimento calmo e executivo
          speed: 38 + lane * 6,
          cycle,
          phase: (lane * 0.28 + p * 0.12 + dirIdx * 0.45) % 1,
          isPrimary: lane === 0 || lane === 1,
        });
      }
    }

    ([-1, 1] as const).forEach((side, sIdx) => {
      const yStart = cy + dir * (h * 0.45);
      const xStart = cx + side * (w * 0.35);
      const vx = cx + side * (kw + 11 - sIdx * 5);
      const vy = cy + dir * (kh + 4);
      const dx = Math.abs(vx - xStart);
      const midX = vx - side * Math.min(dx * 0.45, Math.abs(yStart - vy));
      const pts: [number, number][] = [
        [xStart, yStart],
        [midX, yStart],
        [vx, vy],
      ];
      const poly = buildPolyline(pts);
      const cycle = poly.total * 3.2 + 200;
      routes.push({
        poly,
        speed: 32,
        cycle,
        phase: (sIdx * 0.5 + (dir > 0 ? 0.25 : 0.75)) % 1,
        isPrimary: true,
        endsInVia: vias.length,
      });
      vias.push({ x: vx, y: vy });
    });
  });

  return { routes, vias };
}

export default function LoginLogoPcbBackdrop() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let scene: { routes: PcbRoute[]; vias: ViaPoint[] } | null = null;
    let rafId = 0;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = setupPcbScene(width, height);
    };

    updateSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(container);
    } else {
      window.addEventListener('resize', updateSize);
    }

    const t0 = performance.now();

    const render = (now: number) => {
      if (width > 0 && height > 0 && scene) {
        const t = (now - t0) * 0.001;
        ctx.clearRect(0, 0, width, height);

        // 1. Malha sutil de plano de terra (pontos estáticos de engenharia)
        ctx.fillStyle = 'rgba(148,163,184,0.04)';
        for (let x = 12; x < width; x += 22) {
          for (let y = 12; y < height; y += 22) {
            ctx.fillRect(x, y, 1, 1);
          }
        }

        // 2. Trilhas gravadas no substrato (fundo técnico sóbrio e silencioso)
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < scene.routes.length; i++) {
          const r = scene.routes[i];
          ctx.strokeStyle = r.isPrimary
            ? hexRgba(ACCENT_HEX, 0.16)
            : 'rgba(51,65,85,0.36)';
          ctx.lineWidth = r.isPrimary ? 1.15 : 0.95;
          ctx.beginPath();
          r.poly.pts.forEach((pt, idx) =>
            idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]),
          );
          ctx.stroke();
        }

        // 3. Pulsos sutis com tráfego escasso (apenas 2 a 4 feixes finos ativos no board ao mesmo tempo)
        const viaHeat = new Array<number>(scene.vias.length).fill(0);
        for (let i = 0; i < scene.routes.length; i++) {
          const r = scene.routes[i];
          const headD = (t * r.speed + r.phase * r.cycle) % r.cycle;

          // Apenas desenha se o feixe estiver dentro da extensão da trilha
          if (headD >= 0 && headD <= r.poly.total + 60) {
            strokeSoftBeamOnPoly(
              ctx,
              r.poly,
              headD,
              // Cauda longa e suave sem cabeça pontiaguda
              62,
              ACCENT_HEX,
              r.isPrimary ? 1.5 : 1.1,
              r.isPrimary ? 0.65 : 0.38,
            );
          }

          if (r.endsInVia !== undefined) {
            const distEnd = Math.abs(headD - r.poly.total);
            if (distEnd < 28) {
              viaHeat[r.endsInVia] = Math.max(viaHeat[r.endsInVia], 1 - distEnd / 28);
            }
          }
        }

        // 4. Vias metalizadas com aquecimento térmico suave e natural
        for (let i = 0; i < scene.vias.length; i++) {
          const v = scene.vias[i];
          const glow = viaHeat[i];
          if (glow > 0.05) {
            ctx.fillStyle = hexRgba(ACCENT_HEX, glow * 0.22);
            ctx.beginPath();
            ctx.arc(v.x, v.y, 6.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#080a0f';
          ctx.strokeStyle = glow > 0.1 ? hexRgba(ACCENT_HEX, 0.85) : 'rgba(71,85,105,0.55)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(v.x, v.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // 5. Atenuação suave sob o logotipo Austen
        const cx = width * 0.5;
        const cy = height * 0.5;
        const rx = Math.min(width * 0.30, 145);
        const ry = Math.min(height * 0.26, 48);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
        g.addColorStop(0, 'rgba(8,10,15,0.65)');
        g.addColorStop(0.7, 'rgba(8,10,15,0.28)');
        g.addColorStop(1, 'rgba(8,10,15,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener('resize', updateSize);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none z-0"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
