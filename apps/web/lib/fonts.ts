import { Fraunces, Instrument_Sans } from 'next/font/google';

// Display: Fraunces (warm serif — reads like a printed menu). Text: Instrument Sans.
// Both carry latin-ext, so š č ć ž đ come from the real font and not a fallback. Only the weight axis is loaded:
// adding Fraunces' SOFT and opsz axes more than doubles the font download (262 KB instead of ~120 KB).
// The files are fetched from Google at build time and served from our own origin afterwards.
export const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const instrument = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-instrument',
  display: 'swap',
});

export const fontClasses = `${fraunces.variable} ${instrument.variable}`;
