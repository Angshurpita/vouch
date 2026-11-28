'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'dark' | 'light';

export interface ThemeColors {
  isDark: boolean;
  bg: string;
  bgSecondary: string;
  cardBg: string;
  cardBorder: string;
  cardBorderHover: string;
  cardShadow: string;
  cardSpecular: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentGlow: string;
  accentBg: string;
  codeBg: string;
  codeBorder: string;
  navBg: string;
  navBorder: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  liquidOrb1: string;
  liquidOrb2: string;
  liquidOrb3: string;
}

const darkColors: ThemeColors = {
  isDark: true,
  bg: '#070b14',
  bgSecondary: '#0c1322',
  cardBg: 'rgba(15, 23, 42, 0.65)',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  cardBorderHover: 'rgba(56, 189, 248, 0.35)',
  cardShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.6)',
  cardSpecular: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)',
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  accent: '#0284c7',
  accentHover: '#0369a1',
  accentGlow: 'rgba(2, 132, 199, 0.3)',
  accentBg: 'rgba(2, 132, 199, 0.12)',
  codeBg: 'rgba(10, 15, 28, 0.95)',
  codeBorder: 'rgba(255, 255, 255, 0.1)',
  navBg: 'rgba(7, 11, 20, 0.85)',
  navBorder: 'rgba(255, 255, 255, 0.08)',
  badgeBg: 'rgba(2, 132, 199, 0.15)',
  badgeText: '#38bdf8',
  badgeBorder: 'rgba(56, 189, 248, 0.3)',
  liquidOrb1: 'rgba(2, 132, 199, 0.18)',
  liquidOrb2: 'rgba(99, 102, 241, 0.14)',
  liquidOrb3: 'rgba(14, 165, 233, 0.1)'
};

const lightColors: ThemeColors = {
  isDark: false,
  bg: '#f8fafc',
  bgSecondary: '#f1f5f9',
  cardBg: 'rgba(255, 255, 255, 0.85)',
  cardBorder: 'rgba(15, 23, 42, 0.1)',
  cardBorderHover: 'rgba(2, 132, 199, 0.5)',
  cardShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.08)',
  cardSpecular: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
  textPrimary: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  accent: '#0284c7',
  accentHover: '#0369a1',
  accentGlow: 'rgba(2, 132, 199, 0.15)',
  accentBg: 'rgba(2, 132, 199, 0.08)',
  codeBg: '#ffffff',
  codeBorder: 'rgba(15, 23, 42, 0.12)',
  navBg: 'rgba(255, 255, 255, 0.88)',
  navBorder: 'rgba(15, 23, 42, 0.08)',
  badgeBg: 'rgba(2, 132, 199, 0.1)',
  badgeText: '#0284c7',
  badgeBorder: 'rgba(2, 132, 199, 0.25)',
  liquidOrb1: 'rgba(2, 132, 199, 0.12)',
  liquidOrb2: 'rgba(99, 102, 241, 0.08)',
  liquidOrb3: 'rgba(56, 189, 248, 0.08)'
};

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
  colors: darkColors
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('vouch_theme') as Theme | null;
      if (saved === 'dark' || saved === 'light') {
        setThemeState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem('vouch_theme', newTheme);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const colors = theme === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
