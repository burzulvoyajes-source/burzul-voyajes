import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  sway: number;
}

export default function KashmirSnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    const flakes: Flake[] = [];

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    resize();

    for (let i = 0; i < 32; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 2,
        speedY: 0.45 + Math.random() * 0.75,
        sway: Math.random() * 6,
      });
    }

    window.addEventListener('resize', resize);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.sway += 0.015;
        f.x += Math.sin(f.sway) * 0.3;
        f.y += f.speedY;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fill();
      }
      animationId = window.requestAnimationFrame(tick);
    };

    animationId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="kashmir-snow-canvas"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40"
    />
  );
}
