import React, { useEffect, useRef } from 'react';

/**
 * Architectural Diamond Lattice & Precision Signal Pulse background.
 * Calm, geometric, and clearly visible on #161316 / #453027 / #FF6D29 / #BABABA.
 */
export default function LogicCanvasBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Floating geometric diamond wireframes + traveling diagonal data beams
    const diamonds = Array.from({ length: 14 }).map((_, i) => ({
      xRatio: ((i * 23 + 9) % 94) / 100,
      yRatio: ((i * 37 + 11) % 90) / 100,
      size: 24 + (i % 4) * 14,
      speed: (0.00012 + (i % 3) * 0.00005) * (i % 2 === 0 ? 1 : -1),
      phase: i * 0.85,
      isEmber: i % 3 === 0,
    }));

    const beams = Array.from({ length: 5 }).map((_, i) => ({
      pos: (i * 0.22) % 1,
      speed: 0.0007 + (i % 3) * 0.00025,
      yRatio: 0.14 + i * 0.18,
      isEmber: i % 2 === 0,
    }));

    let tick = 0;

    const draw = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural diagonal lattice lines
      const spacing = 110;
      ctx.strokeStyle = 'rgba(69, 48, 39, 0.28)';
      ctx.lineWidth = 1;
      for (let x = -height; x < width + height; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height * 0.45, height);
        ctx.stroke();
      }

      // Horizontal precision scan lines with gentle traveling ember pulses
      for (const b of beams) {
        const y = height * b.yRatio;
        ctx.strokeStyle = 'rgba(69, 48, 39, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        b.pos = (b.pos + b.speed) % 1;
        const px = b.pos * width;
        const beamLen = 140;

        const grad = ctx.createLinearGradient(px - beamLen, y, px, y);
        grad.addColorStop(0, 'rgba(255, 109, 41, 0)');
        grad.addColorStop(0.75, b.isEmber ? 'rgba(255, 109, 41, 0.38)' : 'rgba(186, 186, 186, 0.18)');
        grad.addColorStop(1, b.isEmber ? 'rgba(255, 109, 41, 0.85)' : 'rgba(186, 186, 186, 0.45)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px - beamLen, y);
        ctx.lineTo(px, y);
        ctx.stroke();

        // Crisp head dot
        ctx.fillStyle = b.isEmber ? 'rgba(255, 109, 41, 0.85)' : 'rgba(186, 186, 186, 0.5)';
        ctx.beginPath();
        ctx.arc(px, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Calm breathing diamond outlines
      for (const d of diamonds) {
        d.yRatio += d.speed;
        if (d.yRatio < -0.05) d.yRatio = 1.05;
        if (d.yRatio > 1.05) d.yRatio = -0.05;

        const cx = d.xRatio * width;
        const cy = d.yRatio * height;
        const pulse = 0.5 + 0.5 * Math.sin(tick + d.phase);
        const s = d.size * (0.94 + pulse * 0.12);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4 + Math.sin(tick * 0.4 + d.phase) * 0.08);
        ctx.strokeStyle = d.isEmber
          ? `rgba(255, 109, 41, ${0.14 + pulse * 0.16})`
          : `rgba(186, 186, 186, ${0.07 + pulse * 0.08})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-palette-ambient"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
