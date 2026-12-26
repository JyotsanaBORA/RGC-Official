'use client';

import { useEffect, useRef } from 'react';

const CELL_SIZE = 96;
const DECAY_MS = 520;
const MAX_ACTIVE_CELLS = 4;

export default function RevampGridBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const activeCells = new Map();
    let rafId = null;
    let lastPoint = null;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const getPalette = () => {
      const isDark =
        document.documentElement.getAttribute('data-theme') === 'dark' ||
        document.documentElement.classList.contains('dark-theme');

      return isDark
        ? {
            baseLine: 'rgba(241, 245, 239, 0.055)', // #F1F5EF Off-white faint grid
            borderRgb: '140, 195, 165', // Derived from #5D9678 Leaf green border highlight
            maxBorderAlpha: 0.54,
          }
        : {
            baseLine: 'rgba(23, 20, 92, 0.06)', // #17145C Indigo blue faint grid
            borderRgb: '230, 106, 50', // #E66A32 Saffron border highlight
            maxBorderAlpha: 0.50,
          };
    };

    const draw = (now) => {
      rafId = null;
      const palette = getPalette();

      ctx.clearRect(0, 0, width, height);

      // Base square grid lines
      ctx.beginPath();
      ctx.strokeStyle = palette.baseLine;
      ctx.lineWidth = 1;

      for (let x = 0; x <= width; x += CELL_SIZE) {
        const px = Math.floor(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = 0; y <= height; y += CELL_SIZE) {
        const py = Math.floor(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Border-only highlighted mouse-path squares (max 4 active at once)
      if (!reducedMotion && activeCells.size > 0) {
        activeCells.forEach((cell, key) => {
          const elapsed = now - cell.updatedAt;
          const progress = 1 - elapsed / DECAY_MS;
          if (progress <= 0) {
            activeCells.delete(key);
            return;
          }

          const eased = progress * progress;
          const x = cell.col * CELL_SIZE;
          const y = cell.row * CELL_SIZE;

          ctx.strokeStyle = `rgba(${palette.borderRgb}, ${(palette.maxBorderAlpha * eased).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
        });

        if (activeCells.size > 0) {
          rafId = window.requestAnimationFrame(draw);
        }
      }
    };

    const scheduleDraw = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const markCell = (col, row, timestamp) => {
      if (col < 0 || row < 0) return;
      const key = `${col},${row}`;
      if (activeCells.has(key)) {
        activeCells.delete(key);
      }
      activeCells.set(key, { col, row, updatedAt: timestamp });
      while (activeCells.size > MAX_ACTIVE_CELLS) {
        const oldestKey = activeCells.keys().next().value;
        activeCells.delete(oldestKey);
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    };

    const onPointerMove = (e) => {
      if (reducedMotion) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      const x = e.clientX;
      const y = e.clientY;
      const now = performance.now();

      if (lastPoint) {
        const dx = x - lastPoint.x;
        const dy = y - lastPoint.y;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.min(12, Math.ceil(dist / (CELL_SIZE * 0.5))));
        for (let i = 0; i <= steps; i++) {
          const ix = lastPoint.x + (dx * i) / steps;
          const iy = lastPoint.y + (dy * i) / steps;
          markCell(Math.floor(ix / CELL_SIZE), Math.floor(iy / CELL_SIZE), now);
        }
      } else {
        markCell(Math.floor(x / CELL_SIZE), Math.floor(y / CELL_SIZE), now);
      }

      lastPoint = { x, y };
      scheduleDraw();
    };

    const onPointerLeave = () => {
      lastPoint = null;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const observer = new MutationObserver(() => scheduleDraw());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="rg-v2-grid-backdrop" aria-hidden="true" />;
}
