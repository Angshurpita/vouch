'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from './ThemeContext';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoSrc?: string;
  title?: string;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  videoSrc = 'https://drive.google.com/file/d/1L8vxh4_fattxtvUUxNFZIQnSpEGQMl_S/view?usp=sharing',
  title = 'Vouch (@vouchops) — Quick Intro & Architecture'
}) => {
  const { theme, colors } = useTheme();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isDrive = videoSrc.includes('drive.google.com');
  const embedUrl = isDrive
    ? videoSrc.replace(/\/view(\?.*)?$/, '/preview').replace(/\/edit(\?.*)?$/, '/preview')
    : videoSrc;

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle play/pause on open/close for native video
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (!isDrive && videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {
          // Autoplay might be blocked by browser policy until user gesture
        });
      }
    } else {
      document.body.style.overflow = '';
      if (!isDrive && videoRef.current) {
        videoRef.current.pause();
      }
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, isDrive]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: 'rgba(2, 4, 10, 0.85)',
        backdropFilter: 'blur(28px) saturate(180%)',
        WebkitBackdropFilter: 'blur(28px) saturate(180%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 4vw, 32px)',
        animation: 'wordFadeUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '940px',
          backgroundColor: isDark ? '#080d1a' : '#ffffff',
          borderRadius: '24px',
          border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)'}`,
          boxShadow: isDark
            ? '0 1px 0 rgba(255, 255, 255, 0.1) inset, 0 30px 80px -20px rgba(8, 120, 249, 0.4), 0 20px 50px rgba(0, 0, 0, 0.9)'
            : '0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 30px 80px -20px rgba(15, 23, 42, 0.2), 0 20px 50px rgba(0, 0, 0, 0.15)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Modal Top Bar (Akashic-style Bezel Bar) */}
        <div
          style={{
            padding: '14px 20px',
            backgroundColor: isDark ? 'rgba(6, 10, 20, 0.95)' : 'rgba(248, 250, 252, 0.95)',
            borderBottom: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 8px #10b981'
              }}
            />
            <span
              style={{
                fontWeight: 700,
                fontSize: '13.5px',
                letterSpacing: '-0.02em',
                color: colors.textPrimary
              }}
            >
              {title}
            </span>
          </div>

          {/* Close Button with Keyboard Shortcut badge */}
          <button
            onClick={onClose}
            aria-label="Close video player"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '999px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.1)'}`,
              color: colors.textPrimary,
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <span>Close</span>
            <kbd
              style={{
                fontSize: '10px',
                fontFamily: 'Geist Mono, monospace',
                padding: '2px 5px',
                borderRadius: '4px',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)',
                color: colors.textSecondary
              }}
            >
              esc
            </kbd>
          </button>
        </div>

        {/* Video Player Container (16:9 Aspect Ratio) */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            backgroundColor: '#000000',
            aspectRatio: '16 / 9',
            maxHeight: '75vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isDrive ? (
            <iframe
              src={embedUrl}
              title={title}
              width="100%"
              height="100%"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block'
              }}
            />
          ) : (
            <video
              ref={videoRef}
              src={videoSrc}
              controls
              playsInline
              preload="auto"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          )}
        </div>

        {/* Modal Footer Bar */}
        <div
          style={{
            padding: '12px 20px',
            backgroundColor: isDark ? 'rgba(6, 10, 20, 0.95)' : 'rgba(248, 250, 252, 0.95)',
            borderTop: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <span
            style={{
              fontSize: '12px',
              color: colors.textSecondary,
              fontFamily: 'Geist Mono, monospace'
            }}
          >
            VOUCH CONTROL PLANE • ZERO-PII STATUTORY DPDP ENGINE
          </span>

          <a
            href={videoSrc}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: colors.accent,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <span>{isDrive ? 'Open in Google Drive' : 'Open in new tab'}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
};
