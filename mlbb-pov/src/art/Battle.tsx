import React from 'react';
import { C } from '../theme';
import { HeroIcon, OtherHero } from './UI';

// A top-down MOBA lane map on an 800×370 screen: three lanes, a river, towers, minion waves that move with
// time. Generic to the genre; no real map is copied.
export const BattleMap: React.FC<{ t: number; id: string; tint?: string; push?: number }> = ({ t, id, tint = C.cyan, push = 0 }) => {
  const wave = (lane: number, k: number, side: 1 | -1) => {
    const p = ((t * 0.12 + k * 0.17 + lane * 0.31) % 1);
    const s = side === 1 ? p : 1 - p;
    // lanes: top (via top-left corner), mid (diagonal), bottom (via bottom-right corner)
    if (lane === 1) return [80 + s * 640, 320 - s * 270];
    if (lane === 0) return s < 0.5 ? [80, 320 - s * 2 * 270] : [80 + (s - 0.5) * 2 * 640, 50];
    return s < 0.5 ? [80 + s * 2 * 640, 320] : [720, 320 - (s - 0.5) * 2 * 270];
  };
  return (
    <g>
      <defs>
        <linearGradient id={`bm-${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#14302a" />
          <stop offset="100%" stopColor="#2a1630" />
        </linearGradient>
      </defs>
      <rect width={800} height={370} fill={`url(#bm-${id})`} />
      {/* jungle patches */}
      {[[200, 120], [320, 250], [480, 110], [600, 240], [160, 230], [640, 140]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={46} ry={26} fill="#0f2420" opacity={0.8} />
      ))}
      <path d="M0,370 L800,0" stroke="#1d4a66" strokeWidth={46} opacity={0.75} />
      {/* lanes */}
      <path d="M80,320 L80,50 L720,50" stroke="#5c5a4a" strokeWidth={18} fill="none" opacity={0.7} />
      <path d="M80,320 L720,50" stroke="#5c5a4a" strokeWidth={18} opacity={0.7} />
      <path d="M80,320 L720,320 L720,50" stroke="#5c5a4a" strokeWidth={18} fill="none" opacity={0.7} />
      {/* bases and towers */}
      <rect x={50} y={290} width={60} height={60} rx={8} fill={C.cyan} opacity={0.75} />
      <rect x={690} y={20} width={60} height={60} rx={8} fill={C.lose} opacity={0.75} />
      {[[80, 200], [200, 320], [250, 250], [720, 170], [600, 50], [550, 120]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={11} fill={i < 3 ? C.cyan : C.lose} stroke={C.ink} strokeWidth={3} opacity={i < 3 && push > i / 3 ? 0.2 : 1} />
      ))}
      {/* minion waves */}
      {[0, 1, 2].map((lane) => [0, 1, 2].map((k) => {
        const [ax, ay] = wave(lane, k, 1);
        const [bx, by] = wave(lane, k + 0.5, -1);
        return (
          <g key={`${lane}-${k}`}>
            <circle cx={ax} cy={ay} r={5} fill={C.cyan} />
            <circle cx={bx} cy={by} r={5} fill={C.lose} />
          </g>
        );
      }))}
      {/* heroes on the map */}
      <g transform={`translate(${300 + Math.sin(t * 0.8) * 30} ${200 + Math.cos(t * 0.6) * 20})`}><HeroIcon id={`bmh-${id}`} size={0.26} ring={tint} /></g>
      {[[520, 100, '#ff9a5a'], [600, 200, '#ff5d8a'], [450, 160, '#ffb84d']].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${(x as number) + Math.sin(t * 0.9 + i) * 18} ${(y as number) + Math.cos(t * 0.7 + i) * 14})`}><OtherHero id={`bmo-${id}-${i}`} hue={c as string} shape={i} size={0.22} /></g>
      ))}
      {/* HUD: minimap frame and skill buttons */}
      <rect x={0} y={0} width={800} height={370} fill="none" stroke={tint} strokeOpacity={0.25} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={640 + i * 52} cy={318 - (i === 1 ? 26 : 0)} r={22} fill="rgba(10,12,28,0.75)" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
      ))}
      <circle cx={92} cy={300} r={40} fill="rgba(10,12,28,0.5)" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
    </g>
  );
};
