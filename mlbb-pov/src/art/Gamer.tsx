import React from 'react';
import { C } from '../theme';
import { PhoneGrip } from './PhoneGrip';
import { Head } from './Head';
import type { Face } from './Head';

// "Kita": the veteran player, front view, seated, holding his phone in landscape with both hands.
// Drawn in a 600×760 box (hips at the bottom centre). Every pose and face is a prop, so scenes animate him
// with plain numbers. The phone's back faces the camera; its screen light falls on his face.

export type Expr = 'focus' | 'annoyed' | 'tired' | 'smirk' | 'calm' | 'knowing' | 'bored';

type Props = {
  expr?: Expr;
  blink?: number; // 0 open → 1 closed
  look?: [number, number]; // iris offset, px (−1..1 each)
  lean?: number; // degrees, + leans forward/right
  slump?: number; // 0..1, sinks into the chair
  breathe?: number; // −1..1
  tap?: number; // 0..1, thumbs pressing
  headphones?: 'neck' | 'on';
  glow?: string; // phone light colour on the face
  glowAmount?: number;
  phoneDown?: number; // 0..1: lowers the phone into the lap
  mouthOpen?: number; // 0..1, a breath out / sigh
  idPrefix?: string;
};

// brows: [left outer, left inner, right inner, right outer] (dy, + = down)
const FACES: Record<Expr, Face> = {
  focus: { brows: [0, 4, 4, 0], open: 0.95, mouth: 'flat' },
  annoyed: { brows: [-3, 9, 9, -3], open: 0.82, mouth: 'frown' },
  tired: { brows: [4, -3, -3, 4], open: 0.5, mouth: 'flat', bags: true },
  bored: { brows: [2, 1, 1, 2], open: 0.55, mouth: 'flat', bags: true },
  smirk: { brows: [1, 2, 0, -5], open: 0.7, mouth: 'smirk' },
  calm: { brows: [1, 0, 0, 1], open: 0.62, mouth: 'soft' },
  knowing: { brows: [2, 3, -1, -7], open: 0.68, mouth: 'smirk' },
};

export const Gamer: React.FC<Props> = ({
  expr = 'focus', blink = 0, look = [0, 0], lean = 0, slump = 0, breathe = 0, tap = 0, headphones = 'neck',
  glow = C.cyan, glowAmount = 1, phoneDown = 0, mouthOpen = 0, idPrefix = 'g',
}) => {
  const phoneY = 455 + phoneDown * 120;
  const handY = phoneY + 47;
  const id = (s: string) => `${idPrefix}-${s}`;
  return (
    <g transform={`rotate(${lean} 300 760) translate(0 ${slump * 38})`}>
      <defs>
        <linearGradient id={id('hood')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.hoodieLight} />
          <stop offset="55%" stopColor={C.hoodie} />
          <stop offset="100%" stopColor={C.hoodieShade} />
        </linearGradient>
      </defs>

      {/* body breathes from the hips */}
      <g transform={`translate(300 760) scale(1 ${1 + breathe * 0.008}) translate(-300 -760)`}>
        {/* hood folded behind the neck */}
        <path d="M200,318 C220,276 380,276 400,318 L404,352 C362,326 238,326 196,352 Z" fill={C.hoodieShade} stroke={C.ink} strokeWidth={4} />
        {/* torso */}
        <path d="M146,356 C168,318 232,304 300,304 C368,304 432,318 454,356 L486,760 L114,760 Z" fill={`url(#${id('hood')})`} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M300,330 L300,760" stroke={C.hoodieShade} strokeWidth={3} opacity={0.6} />
        {/* drawstrings */}
        <path d="M284,318 C282,350 280,380 282,404" stroke="#d9dbe8" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M316,318 C318,348 320,374 318,398" stroke="#d9dbe8" strokeWidth={4} fill="none" strokeLinecap="round" />
        <rect x={278} y={402} width={8} height={14} rx={3} fill={C.cyan} />
        <rect x={314} y={396} width={8} height={14} rx={3} fill={C.cyan} />
      </g>

      {/* neck */}
      <path d="M272,258 L328,258 L332,322 C318,332 282,332 268,322 Z" fill={C.skinShade} stroke={C.ink} strokeWidth={4} />

      {/* headphones resting on the neck */}
      {headphones === 'neck' && (
        <g>
          <path d="M214,326 C226,382 374,382 386,326" fill="none" stroke="#0d0e18" strokeWidth={13} strokeLinecap="round" />
          <ellipse cx={212} cy={324} rx={27} ry={35} fill="#12141f" stroke={C.ink} strokeWidth={4} />
          <ellipse cx={212} cy={324} rx={17} ry={24} fill="none" stroke={C.cyan} strokeWidth={2} opacity={0.55} />
          <ellipse cx={388} cy={324} rx={27} ry={35} fill="#12141f" stroke={C.ink} strokeWidth={4} />
          <ellipse cx={388} cy={324} rx={17} ry={24} fill="none" stroke={C.magenta} strokeWidth={2} opacity={0.55} />
        </g>
      )}

      {/* head: the shared face, his hair, the phone's light from below and a magenta rim from the room */}
      <g transform="translate(300 212)">
        <Head face={FACES[expr]} skin={C.skin} shade={C.skinShade} hair="crop" hairColor={C.hair} blink={blink} look={look} rim={C.magenta} glow={glow} glowAmount={glowAmount} mouthOpen={mouthOpen} id={id('head')} />
      </g>

      {/* headphones on the ears (scene 5: the world goes quiet) */}
      {headphones === 'on' && (
        <g transform="translate(0 24)">
          <path d="M224,180 C214,40 386,40 376,180" fill="none" stroke="#0d0e18" strokeWidth={15} strokeLinecap="round" />
          <path d="M232,96 C262,52 338,52 368,96" fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.5} />
          <ellipse cx={226} cy={190} rx={26} ry={36} fill="#12141f" stroke={C.ink} strokeWidth={4} />
          <ellipse cx={226} cy={190} rx={15} ry={24} fill="none" stroke={C.cyan} strokeWidth={2.5} opacity={0.7} />
          <ellipse cx={374} cy={190} rx={26} ry={36} fill="#12141f" stroke={C.ink} strokeWidth={4} />
          <ellipse cx={374} cy={190} rx={15} ry={24} fill="none" stroke={C.magenta} strokeWidth={2.5} opacity={0.7} />
        </g>
      )}

      {/* arms: outline stroke under the sleeve stroke */}
      {[
        `M168,372 C140,450 132,540 156,${handY + 52} C176,${handY + 40} 196,${handY + 14} 210,${handY}`,
        `M432,372 C460,450 468,540 444,${handY + 52} C424,${handY + 40} 404,${handY + 14} 390,${handY}`,
      ].map((d, i) => (
        <g key={i}>
          <path d={d} stroke={C.ink} strokeWidth={70} fill="none" strokeLinecap="round" />
          <path d={d} stroke={i === 0 ? C.hoodieLight : C.hoodieShade} strokeWidth={60} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* cuffs */}
      <ellipse cx={206} cy={handY + 6} rx={26} ry={30} fill={C.hoodieShade} stroke={C.ink} strokeWidth={4} />
      <ellipse cx={394} cy={handY + 6} rx={26} ry={30} fill={C.hoodieShade} stroke={C.ink} strokeWidth={4} />

      {/* phone in a landscape grip, hands round its ends (shared with the other players) */}
      <PhoneGrip cx={300} cy={phoneY + 47} w={200} skin={{ skin: C.skin, shade: C.skinShade, light: C.skinLight }} glow={glow} glowAmount={glowAmount} tap={tap} />
    </g>
  );
};
