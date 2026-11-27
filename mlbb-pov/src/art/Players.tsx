import React from 'react';
import { C } from '../theme';
import { Head } from './Head';
import type { Face, Hair } from './Head';
import { PhoneGrip } from './PhoneGrip';

// Other players: head and shoulders in a 400×460 box (shoulders at the bottom), holding their phones in the
// same landscape grip as "kita". The face is the shared Head, so the cast reads as one well-drawn world.

export type PExpr = 'amazed' | 'confused' | 'frustrated' | 'raging' | 'neutral' | 'sweat';
export type Look = { skin: string; shade: string; hair: Hair; hairColor: string; shirt: string; accent: string; glasses?: boolean; lashes?: boolean };

export const CAST: Record<string, Look> = {
  danial: { skin: '#c48a5e', shade: '#9a6440', hair: 'cap', hairColor: '#17131a', shirt: '#3c4a8a', accent: '#ff8a3d' },
  aisyah: { skin: '#e0ae88', shade: '#b8865f', hair: 'tudung', hairColor: '#2f6f73', shirt: '#2a2f52', accent: '#3b8f8f', lashes: true },
  kumar: { skin: '#8a5a3c', shade: '#6a4229', hair: 'curly', hairColor: '#120f14', shirt: '#5a2d4a', accent: C.gold, glasses: true },
  wei: { skin: '#e8c29c', shade: '#c49a74', hair: 'spiky', hairColor: '#1b1720', shirt: '#2d5a48', accent: C.cyan },
  hafiz: { skin: '#b07a50', shade: '#8c5a36', hair: 'side', hairColor: '#120e12', shirt: '#4a2a2a', accent: C.magenta },
};

const FACES: Record<PExpr, Face> = {
  amazed: { brows: [-12, -10, -10, -12], open: 1.18, mouth: 'open' },
  confused: { brows: [-10, -4, 6, 3], open: 0.9, mouth: 'wavy' },
  frustrated: { brows: [-2, 9, 9, -2], open: 0.62, mouth: 'grit' },
  raging: { brows: [-5, 13, 13, -5], open: 0.55, mouth: 'shout' },
  neutral: { brows: [0, 1, 1, 0], open: 0.92, mouth: 'flat' },
  sweat: { brows: [4, -6, -6, 4], open: 0.9, mouth: 'frown' },
};

export const Player: React.FC<{ look: Look; expr?: PExpr; blink?: number; id: string; phone?: boolean; shake?: number }> = ({ look, expr = 'neutral', blink = 0, id, phone = true, shake = 0 }) => {
  const jitter = shake ? Math.sin(shake * 60) * 3 : 0;
  return (
    <g transform={`translate(${jitter} 0)`}>
      {/* a tudung drapes over the shoulders behind the face */}
      {look.hair === 'tudung' && (
        <path transform="translate(0 30)" d="M118,186 C104,96 156,54 200,54 C244,54 296,96 282,186 C296,262 316,318 336,350 C292,338 244,330 200,330 C156,330 108,338 64,350 C84,318 104,262 118,186 Z" fill={look.accent} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      )}
      {/* shoulders and collar */}
      <path d="M60,460 C66,360 120,322 200,318 C280,322 334,360 340,460 Z" fill={look.shirt} stroke={C.ink} strokeWidth={5} />
      <path d="M170,322 L200,352 L230,322" fill="none" stroke={look.hair === 'tudung' ? C.cyan : look.accent} strokeWidth={6} strokeLinejoin="round" />
      {look.hair === 'tudung' && <path d="M140,300 C170,324 230,324 260,300 L250,338 C220,352 180,352 150,338 Z" fill={look.accent} stroke={C.ink} strokeWidth={4} />}
      {/* neck */}
      <path d="M180,276 L220,276 L224,322 C212,332 188,332 176,322 Z" fill={look.shade} stroke={C.ink} strokeWidth={4} />
      <g transform="translate(200 206) scale(0.86)">
        <Head
          face={FACES[expr]} skin={look.skin} shade={look.shade} hair={look.hair} hairColor={look.hairColor} accent={look.accent}
          blink={blink} lashes={look.lashes} glasses={look.glasses} blush={look.lashes ? 1 : 0} glow={C.cyan} glowAmount={0.7} id={id}
        />
        {expr === 'raging' && <path d="M-70,-36 C-72,-92 -40,-116 0,-116 C40,-116 72,-92 70,-36 L67,12 C62,52 36,82 0,90 C-36,82 -62,52 -67,12 Z" fill={C.lose} opacity={0.12} />}
      </g>
      {/* reaction marks */}
      {(expr === 'sweat' || expr === 'frustrated') && <path d="M268,148 C264,160 260,168 266,174 C272,178 278,170 274,158 Z" fill="#9fe3ff" stroke={C.ink} strokeWidth={3} />}
      {expr === 'raging' && (
        <g stroke={C.lose} strokeWidth={5} strokeLinecap="round">
          <path d="M252,122 L266,108 M260,130 L280,124 M244,114 L250,96" />
        </g>
      )}
      {/* forearms up from the bottom of the frame, phone in a landscape grip (same as "kita") */}
      {phone && (
        <g>
          {[`M70,470 C96,440 118,420 128,398`, `M330,470 C304,440 282,420 272,398`].map((d, i) => (
            <g key={i}>
              <path d={d} stroke={C.ink} strokeWidth={50} fill="none" strokeLinecap="round" />
              <path d={d} stroke={look.shirt} strokeWidth={42} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <PhoneGrip cx={200} cy={392} w={168} skin={{ skin: look.skin, shade: look.shade, light: look.skin }} glow={C.cyan} tap={shake ? 0.6 : 0} />
        </g>
      )}
    </g>
  );
};
