import React, { useEffect, useRef } from 'react';
import { drawPlayerChibi } from '../engine/ChibiRenderer';
import { WeaponClass } from '../types/game';

interface ChibiPreviewProps {
  weaponClass: WeaponClass;
  size?: number;
  className?: string;
}

export const ChibiPreview: React.FC<ChibiPreviewProps> = ({
  weaponClass,
  size = 128,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const time = (now - start) / 1000;
      ctx.clearRect(0, 0, size, size);

      // Subtle ritual floor glow behind preview chibi
      const cx = size / 2;
      const cy = size * 0.58;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.44);
      if (weaponClass === 'exorcist') {
        grad.addColorStop(0, 'rgba(225, 29, 72, 0.25)');
      } else if (weaponClass === 'hunter') {
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
      } else {
        grad.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
      }
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
      ctx.fill();

      drawPlayerChibi(
        ctx,
        cx,
        cy,
        weaponClass,
        Math.sin(time * 1.4) * 0.22,
        time * 0.8,
        false,
        false,
        0,
        time,
        size / 92
      );

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [weaponClass, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
