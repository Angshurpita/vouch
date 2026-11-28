'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from './ThemeContext';

export const AmbientSkyCanvas: React.FC = () => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0.5,
    y: 0.3,
    targetX: 0.5,
    targetY: 0.3
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX / window.innerWidth;
      mouseRef.current.targetY = e.clientY / window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let t = 0;
    const isDark = theme === 'dark';

    const render = () => {
      t += 0.008;

      // Smooth mouse lerp
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Deep celestial foundation
      const baseGradient = ctx.createLinearGradient(0, 0, 0, height);
      if (isDark) {
        baseGradient.addColorStop(0, '#05070e');
        baseGradient.addColorStop(0.5, '#070b16');
        baseGradient.addColorStop(1, '#05070e');
      } else {
        baseGradient.addColorStop(0, '#f8fafc');
        baseGradient.addColorStop(0.5, '#f1f5f9');
        baseGradient.addColorStop(1, '#e2e8f0');
      }
      ctx.fillStyle = baseGradient;
      ctx.fillRect(0, 0, width, height);

      // Primary Glacier Sky Orb (top center/left drifting)
      const orb1X = width * (0.35 + Math.sin(t * 0.7) * 0.12);
      const orb1Y = height * (0.22 + Math.cos(t * 0.9) * 0.08);
      const orb1Radius = Math.max(width, height) * 0.45;
      const orb1Grad = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, orb1Radius);
      if (isDark) {
        orb1Grad.addColorStop(0, 'rgba(8, 120, 249, 0.22)');
        orb1Grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
        orb1Grad.addColorStop(1, 'rgba(8, 120, 249, 0)');
      } else {
        orb1Grad.addColorStop(0, 'rgba(8, 120, 249, 0.12)');
        orb1Grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.05)');
        orb1Grad.addColorStop(1, 'rgba(8, 120, 249, 0)');
      }
      ctx.fillStyle = orb1Grad;
      ctx.beginPath();
      ctx.arc(orb1X, orb1Y, orb1Radius, 0, Math.PI * 2);
      ctx.fill();

      // Secondary Cobalt / Violet Orb (mid right)
      const orb2X = width * (0.75 + Math.cos(t * 0.6) * 0.1);
      const orb2Y = height * (0.45 + Math.sin(t * 0.8) * 0.1);
      const orb2Radius = Math.max(width, height) * 0.4;
      const orb2Grad = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, orb2Radius);
      if (isDark) {
        orb2Grad.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
        orb2Grad.addColorStop(0.5, 'rgba(129, 140, 248, 0.06)');
        orb2Grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      } else {
        orb2Grad.addColorStop(0, 'rgba(99, 102, 241, 0.09)');
        orb2Grad.addColorStop(0.5, 'rgba(129, 140, 248, 0.03)');
        orb2Grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      }
      ctx.fillStyle = orb2Grad;
      ctx.beginPath();
      ctx.arc(orb2X, orb2Y, orb2Radius, 0, Math.PI * 2);
      ctx.fill();

      // Cryptographic Emerald Trust Beacon (lower left) - Vouch Signature
      const orb3X = width * (0.2 + Math.sin(t * 0.5) * 0.08);
      const orb3Y = height * (0.75 + Math.cos(t * 0.7) * 0.08);
      const orb3Radius = Math.max(width, height) * 0.35;
      const orb3Grad = ctx.createRadialGradient(orb3X, orb3Y, 0, orb3X, orb3Y, orb3Radius);
      if (isDark) {
        orb3Grad.addColorStop(0, 'rgba(16, 185, 129, 0.12)');
        orb3Grad.addColorStop(0.5, 'rgba(52, 211, 153, 0.04)');
        orb3Grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      } else {
        orb3Grad.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
        orb3Grad.addColorStop(0.5, 'rgba(52, 211, 153, 0.02)');
        orb3Grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      }
      ctx.fillStyle = orb3Grad;
      ctx.beginPath();
      ctx.arc(orb3X, orb3Y, orb3Radius, 0, Math.PI * 2);
      ctx.fill();

      // Interactive Pointer Spotlight (Akashic-style dynamic illumination)
      const pointerX = width * mouseRef.current.x;
      const pointerY = height * mouseRef.current.y;
      const pointerRadius = Math.max(width, height) * 0.28;
      const pointerGrad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, pointerRadius);
      if (isDark) {
        pointerGrad.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
        pointerGrad.addColorStop(0.5, 'rgba(8, 120, 249, 0.04)');
        pointerGrad.addColorStop(1, 'rgba(8, 120, 249, 0)');
      } else {
        pointerGrad.addColorStop(0, 'rgba(8, 120, 249, 0.07)');
        pointerGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.02)');
        pointerGrad.addColorStop(1, 'rgba(8, 120, 249, 0)');
      }
      ctx.fillStyle = pointerGrad;
      ctx.beginPath();
      ctx.arc(pointerX, pointerY, pointerRadius, 0, Math.PI * 2);
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
          transition: 'opacity 0.5s ease'
        }}
      />
      {/* Subtle dither/grain overlay for filmic velvet texture */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 1,
          opacity: theme === 'dark' ? 0.035 : 0.02,
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.8) 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }}
      />
    </>
  );
};
