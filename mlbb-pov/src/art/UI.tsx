import React from 'react';
import { C, DISPLAY, SANS } from '../theme';

// Game-interface pieces in the spirit of a mobile MOBA, all drawn here: no game's logos, hero art or badges.

export type Tier = 'new' | 'warrior' | 'elite' | 'master' | 'grandmaster' | 'epic' | 'legend' | 'mythic';
export const TIERS: Tier[] = ['new', 'warrior', 'elite', 'master', 'grandmaster', 'epic', 'legend', 'mythic'];
export const TIER_NAME: Record<Tier, string> = {
  new: 'Akaun Baru', warrior: 'Warrior', elite: 'Elite', master: 'Master', grandmaster: 'Grandmaster', epic: 'Epic', legend: 'Legend', mythic: 'Mythic',
};
export const TIER_COLOR: Record<Tier, [string, string]> = {
  new: ['#8a93b8', '#4a5178'],
  warrior: ['#d39a66', '#7a4a28'],
  elite: ['#dfe6f1', '#7d889c'],
  master: ['#ffd66b', '#a8761c'],
  grandmaster: ['#64f0dc', '#1b7f78'],
  epic: ['#b48cff', '#5a34b8'],
  legend: ['#ffa45c', '#b8441c'],
  mythic: ['#ff7cc4', '#a01c66'],
};

const SHIELD = 'M0,-62 L50,-40 L46,18 C42,46 20,62 0,72 C-20,62 -42,46 -46,18 L-50,-40 Z';

// A rank emblem, centred on (0,0), about 160 px tall at size 1. Ornaments grow with the tier.
export const RankBadge: React.FC<{ tier: Tier; size?: number; id: string; glow?: number }> = ({ tier, size = 1, id, glow = 0 }) => {
  const [hi, lo] = TIER_COLOR[tier];
  const level = TIERS.indexOf(tier);
  return (
    <g transform={`scale(${size})`}>
      <defs>
        <linearGradient id={`rb-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hi} />
          <stop offset="100%" stopColor={lo} />
        </linearGradient>
        <radialGradient id={`rbg-${id}`}>
          <stop offset="0%" stopColor={hi} stopOpacity={0.55} />
          <stop offset="100%" stopColor={hi} stopOpacity={0} />
        </radialGradient>
      </defs>
      {glow > 0 && <circle r={120} fill={`url(#rbg-${id})`} opacity={glow} />}
      {tier === 'new' ? (
        <g>
          <circle r={58} fill={C.bg2} stroke={hi} strokeWidth={6} strokeDasharray="14 10" />
          <path d="M0,-26 L0,26 M-26,0 L26,0" stroke={C.text} strokeWidth={10} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {/* wings from Legend up */}
          {level >= 6 && [-1, 1].map((s) => (
            <path key={s} transform={`scale(${s} 1)`} d="M44,-30 C84,-50 112,-36 122,-10 C100,-18 86,-12 76,2 C96,0 104,10 106,24 C88,16 72,20 58,32 Z" fill={`url(#rb-${id})`} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          ))}
          {/* laurels from Master up */}
          {level >= 3 && level < 6 && [-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              {[0, 1, 2, 3].map((k) => (
                <ellipse key={k} cx={58 + k * 3} cy={-24 + k * 22} rx={9} ry={17} transform={`rotate(${-20 + k * 18} ${58 + k * 3} ${-24 + k * 22})`} fill={hi} stroke={C.ink} strokeWidth={3} />
              ))}
            </g>
          ))}
          <path d={SHIELD} fill={`url(#rb-${id})`} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M0,-48 L38,-31 L35,14 C32,36 16,49 0,57 C-16,49 -32,36 -35,14 L-38,-31 Z" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={3} />
          {/* centre mark: one chevron per step, a star from Epic, a crown on Mythic */}
          {level < 5 && Array.from({ length: Math.max(1, level) }, (_, k) => (
            <path key={k} d={`M-20,${-6 + k * 14 - level * 6} L0,${8 + k * 14 - level * 6} L20,${-6 + k * 14 - level * 6}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
          ))}
          {level >= 5 && <path d="M0,-30 L9,-8 L32,-8 L13,6 L20,28 L0,15 L-20,28 L-13,6 L-32,-8 L-9,-8 Z" fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={0.92} />}
          {level === 7 && <path d="M-30,-66 L-18,-86 L-6,-70 L0,-92 L6,-70 L18,-86 L30,-66 Z" fill={C.gold} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />}
        </g>
      )}
    </g>
  );
};

// The one hero "kita" always plays: a hooded blade-dancer with a cyan visor. An original design.
export const HeroIcon: React.FC<{ size?: number; id: string; ring?: string; locked?: number }> = ({ size = 1, id, ring = C.cyan, locked = 0 }) => (
  <g transform={`scale(${size})`}>
    <defs>
      <clipPath id={`hc-${id}`}>
        <circle r={56} />
      </clipPath>
      <linearGradient id={`hb-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2a3170" />
        <stop offset="100%" stopColor="#0c0f2a" />
      </linearGradient>
    </defs>
    <circle r={60} fill={C.ink} />
    <g clipPath={`url(#hc-${id})`}>
      <rect x={-60} y={-60} width={120} height={120} fill={`url(#hb-${id})`} />
      <path d="M-70,40 L60,-70" stroke={C.cyan} strokeWidth={6} opacity={0.5} />
      {/* hood and shoulders */}
      <path d="M-50,70 C-46,30 -30,14 0,12 C30,14 46,30 50,70 Z" fill="#2c2f4e" />
      <path d="M-28,8 C-34,-30 -20,-46 0,-48 C20,-46 34,-30 28,8 C18,20 -18,20 -28,8 Z" fill="#363a62" stroke={C.ink} strokeWidth={3} />
      <path d="M-20,-6 C-20,-26 20,-26 20,-6 L18,10 L-18,10 Z" fill="#0b0d1c" />
      {/* visor and scarf */}
      <path d="M-18,-10 L18,-10 L14,-2 L-14,-2 Z" fill={C.cyan} />
      <path d="M-22,6 C-10,14 10,14 22,6 L26,22 C10,30 -10,30 -26,22 Z" fill={C.magenta} stroke={C.ink} strokeWidth={3} />
      <path d="M30,-50 L44,40" stroke="#c9cfe8" strokeWidth={5} />
    </g>
    <circle r={58} fill="none" stroke={ring} strokeWidth={5} />
    {locked > 0 && (
      <g opacity={locked}>
        <circle r={66} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray="6 8" />
      </g>
    )}
  </g>
);

// A generic hero portrait for other players (only colour and silhouette change).
export const OtherHero: React.FC<{ hue: string; shape?: number; size?: number; id: string; dim?: number }> = ({ hue, shape = 0, size = 1, id, dim = 0 }) => (
  <g transform={`scale(${size})`} opacity={1 - dim * 0.5}>
    <defs>
      <clipPath id={`oc-${id}`}>
        <circle r={56} />
      </clipPath>
    </defs>
    <circle r={60} fill={C.ink} />
    <g clipPath={`url(#oc-${id})`}>
      <rect x={-60} y={-60} width={120} height={120} fill={C.bg3} />
      <path d="M-50,70 C-46,30 -30,16 0,14 C30,16 46,30 50,70 Z" fill={hue} opacity={0.7} />
      {shape % 3 === 0 && <circle cy={-12} r={24} fill={hue} />}
      {shape % 3 === 1 && <path d="M-24,4 L0,-40 L24,4 Z" fill={hue} />}
      {shape % 3 === 2 && <rect x={-22} y={-34} width={44} height={40} rx={10} fill={hue} />}
    </g>
    <circle r={58} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={4} />
  </g>
);

// A landscape phone seen from the front; children draw on an 800×370 screen.
export const PhoneFrame: React.FC<{ children: React.ReactNode; id: string; glow?: string }> = ({ children, id, glow = C.cyan }) => (
  <g>
    <defs>
      <clipPath id={`ps-${id}`}>
        <rect x={0} y={0} width={800} height={370} rx={22} />
      </clipPath>
      <radialGradient id={`pg-${id}`}>
        <stop offset="0%" stopColor={glow} stopOpacity={0.28} />
        <stop offset="100%" stopColor={glow} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={400} cy={185} rx={560} ry={330} fill={`url(#pg-${id})`} />
    <rect x={-30} y={-24} width={860} height={418} rx={52} fill="#0b0c14" stroke="#2a2d44" strokeWidth={4} />
    <rect x={-18} y={-12} width={836} height={394} rx={42} fill="#05060b" />
    <g clipPath={`url(#ps-${id})`}>
      <rect width={800} height={370} fill={C.bg1} />
      {children}
    </g>
    <circle cx={-6} cy={185} r={6} fill="#14151f" />
  </g>
);

// The kind of screen panel the game's menus use: dark glass with a thin bright edge.
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; accent?: string; children?: React.ReactNode; fill?: string }> = ({ x, y, w, h, accent = C.cyan, children, fill = 'rgba(16,20,44,0.92)' }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M14,0 L${w},0 L${w},${h - 14} L${w - 14},${h} L0,${h} L0,14 Z`} fill={fill} stroke={accent} strokeOpacity={0.55} strokeWidth={2.5} />
    <path d={`M14,0 L${Math.min(120, w)},0`} stroke={accent} strokeWidth={5} />
    {children}
  </g>
);

// A value we refuse to make up: shown as dots, never as a number.
export const Masked: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; suffix?: string }> = ({ x, y, size = 30, color = C.text, anchor = 'start', suffix = '' }) => (
  <text x={x} y={y} fontFamily={DISPLAY} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={2}>
    ••{suffix}
  </text>
);

export const Label: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; font?: string; spacing?: number; opacity?: number }> = ({ x, y, children, size = 20, color = C.dim, anchor = 'start', weight = 700, font = SANS, spacing = 0, opacity = 1 }) => (
  <text x={x} y={y} fontFamily={font} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={spacing} opacity={opacity}>
    {children}
  </text>
);

// VICTORY / DEFEAT, the banner every match ends on. `k` 0..1 animates it in.
export const ResultBanner: React.FC<{ win: boolean; k: number; scale?: number }> = ({ win, k, scale = 1 }) => {
  const col = win ? C.gold : C.lose;
  const w = 620 * Math.min(1, k * 1.4);
  return (
    <g transform={`scale(${scale * (0.85 + 0.15 * Math.min(1, k))})`} opacity={Math.min(1, k * 2)}>
      <path d={`M${-w / 2},-48 L${w / 2},-48 L${w / 2 + 40},0 L${w / 2},48 L${-w / 2},48 L${-w / 2 - 40},0 Z`} fill={win ? 'rgba(40,30,6,0.92)' : 'rgba(46,8,16,0.92)'} stroke={col} strokeWidth={4} />
      <path d={`M${-w / 2 - 80},0 L${-w / 2 - 50},0 M${w / 2 + 50},0 L${w / 2 + 80},0`} stroke={col} strokeWidth={4} />
      <text y={26} textAnchor="middle" fontFamily={DISPLAY} fontSize={76} fill={col} letterSpacing={14 * k}>{win ? 'VICTORY' : 'DEFEAT'}</text>
    </g>
  );
};

// A horizontal meter with a word instead of a figure ("sikit", "tinggi").
export const Meter: React.FC<{ x: number; y: number; w: number; k: number; color: string; label: string; word: string }> = ({ x, y, w, k, color, label, word }) => (
  <g transform={`translate(${x} ${y})`}>
    <Label x={0} y={0} size={22} color={C.dim}>{label}</Label>
    <rect x={0} y={14} width={w} height={18} rx={9} fill="rgba(255,255,255,0.08)" />
    <rect x={0} y={14} width={Math.max(18, w * k)} height={18} rx={9} fill={color} />
    <Label x={w} y={0} size={24} color={color} anchor="end" weight={800}>{word}</Label>
  </g>
);

// Speech bubble with a tail; grows from its tail. Draw text inside via children (local coords: 0,0 top-left).
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; tail?: 'left' | 'right' | 'down'; fill?: string; stroke?: string; children?: React.ReactNode; tilt?: number }> = ({ x, y, w, h, k, tail = 'down', fill = '#f4f1ea', stroke = C.ink, children, tilt = 0 }) => {
  const tx = tail === 'left' ? 40 : tail === 'right' ? w - 40 : w * 0.3;
  const s = Math.max(0.001, k);
  return (
    <g transform={`translate(${x + tx} ${y + h + 26}) rotate(${tilt}) scale(${s}) translate(${-tx} ${-(h + 26)})`} opacity={Math.min(1, k * 3)}>
      <path d={`M${tx - 18},${h - 2} L${tx + (tail === 'right' ? 16 : -6)},${h + 30} L${tx + 22},${h - 2} Z`} fill={fill} stroke={stroke} strokeWidth={5} strokeLinejoin="round" />
      <rect x={0} y={0} width={w} height={h} rx={Math.min(36, h / 2)} fill={fill} stroke={stroke} strokeWidth={5} />
      <rect x={tx - 16} y={h - 8} width={36} height={8} fill={fill} />
      {children}
    </g>
  );
};
