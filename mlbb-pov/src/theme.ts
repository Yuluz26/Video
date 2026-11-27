import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Dark neon, kept restrained: one cool (cyan) and one warm (magenta) light, gold only for keywords.
export const C = {
  bg0: '#06070f',
  bg1: '#0c0f22',
  bg2: '#151a36',
  bg3: '#1f2547',
  ink: '#07080f',
  line: 'rgba(255,255,255,0.08)',
  text: '#eef1fb',
  dim: 'rgba(238,241,251,0.62)',
  faint: 'rgba(238,241,251,0.32)',
  cyan: '#43e0ff',
  magenta: '#ff4fa6',
  gold: '#ffd25a',
  win: '#53f0b2',
  lose: '#ff5468',
  skin: '#b98157',
  skinShade: '#94603e',
  skinLight: '#cf9a70',
  hair: '#141118',
  hoodie: '#262a45',
  hoodieShade: '#1a1d33',
  hoodieLight: '#333858',
};

export const W = 1080;
export const H = 1920;

export const DISPLAY = 'Anton';
export const SANS = 'Plus Jakarta Sans';

let loaded: Promise<unknown> | null = null;
export const loadFonts = () => {
  loaded ??= Promise.all([
    loadFont({ family: DISPLAY, url: staticFile('fonts/anton-latin-400-normal.woff2'), weight: '400' }),
    loadFont({ family: SANS, url: staticFile('fonts/plus-jakarta-sans-latin-500-normal.woff2'), weight: '500' }),
    loadFont({ family: SANS, url: staticFile('fonts/plus-jakarta-sans-latin-700-normal.woff2'), weight: '700' }),
    loadFont({ family: SANS, url: staticFile('fonts/plus-jakarta-sans-latin-800-normal.woff2'), weight: '800' }),
  ]);
  return loaded;
};
