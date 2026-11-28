import React from 'react';
import { ThemeProvider } from '../components/ThemeContext';

export const metadata = {
  title: 'Vouch (@vouchops) — Zero-PII DPDP Act Compliance Engine',
  description: 'DPDP Act Compliance in 15 Minutes. Zero PII Stored. Shift-left PII discovery, multilingual consent capture, and sub-10ms API enforcement for Indian tech startups.',
  icons: {
    icon: [
      { url: '/logo-transparent.png', type: 'image/png' },
      { url: '/favicon.ico' }
    ],
    shortcut: '/logo-transparent.png',
    apple: '/logo-transparent.png'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" type="image/png" sizes="32x32" href="/logo-transparent.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/logo-transparent.png" />
        <link rel="shortcut icon" href="/logo-transparent.png" />
        <link rel="apple-touch-icon" href="/logo-transparent.png" />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          transition: 'background-color 0.25s ease, color 0.25s ease'
        }}
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
