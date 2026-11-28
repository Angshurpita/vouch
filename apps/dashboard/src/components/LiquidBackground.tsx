'use client';

import React from 'react';
import { useTheme } from './ThemeContext';

export const LiquidBackground: React.FC = () => {
  const { theme, colors } = useTheme();

  return (
    <>
      <style>{`
        @keyframes liquidDrift1 {
          0% {
            transform: translate(0px, 0px) scale(1) rotate(0deg);
          }
          33% {
            transform: translate(60px, -40px) scale(1.15) rotate(120deg);
          }
          66% {
            transform: translate(-40px, 50px) scale(0.9) rotate(240deg);
          }
          100% {
            transform: translate(0px, 0px) scale(1) rotate(360deg);
          }
        }

        @keyframes liquidDrift2 {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          50% {
            transform: translate(-80px, -60px) scale(1.2);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }

        @keyframes liquidDrift3 {
          0% {
            transform: translate(0px, 0px) scale(0.95);
          }
          50% {
            transform: translate(70px, 40px) scale(1.1);
          }
          100% {
            transform: translate(0px, 0px) scale(0.95);
          }
        }

        @keyframes liquidPulseGlow {
          0%, 100% {
            opacity: ${theme === 'dark' ? 0.35 : 0.45};
          }
          50% {
            opacity: ${theme === 'dark' ? 0.65 : 0.75};
          }
        }
      `}</style>

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: 0
        }}
      >
        {/* Liquid Orb 1 - Deep Cyan / Sky */}
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            left: '20%',
            width: '650px',
            height: '650px',
            borderRadius: '45% 55% 63% 37% / 40% 45% 55% 60%',
            background: colors.liquidOrb1,
            filter: 'blur(90px)',
            animation: 'liquidDrift1 22s ease-in-out infinite, liquidPulseGlow 8s ease-in-out infinite',
            willChange: 'transform, opacity'
          }}
        />

        {/* Liquid Orb 2 - Indigo / Violet */}
        <div
          style={{
            position: 'absolute',
            top: '30%',
            right: '-10%',
            width: '750px',
            height: '750px',
            borderRadius: '58% 42% 35% 65% / 53% 58% 42% 47%',
            background: colors.liquidOrb2,
            filter: 'blur(100px)',
            animation: 'liquidDrift2 26s ease-in-out infinite, liquidPulseGlow 10s ease-in-out infinite',
            willChange: 'transform, opacity'
          }}
        />

        {/* Liquid Orb 3 - Electric Blue bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: '-15%',
            left: '10%',
            width: '800px',
            height: '800px',
            borderRadius: '40% 60% 50% 50% / 60% 40% 60% 40%',
            background: colors.liquidOrb3,
            filter: 'blur(110px)',
            animation: 'liquidDrift3 28s ease-in-out infinite',
            willChange: 'transform'
          }}
        />

        {/* Subtle Liquid Glass Mesh Texture Grid */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: theme === 'dark'
              ? 'radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)'
              : 'radial-gradient(rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            opacity: 0.8
          }}
        />
      </div>
    </>
  );
};
