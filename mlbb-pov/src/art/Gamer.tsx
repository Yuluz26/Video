import React from 'react';
import { C } from '../theme';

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

type Face = { brows: [number, number, number, number]; open: number; mouth: string; bags?: boolean };

// brows: [left outer dy, left inner dy, right inner dy, right outer dy]; + is down
const FACES: Record<Expr, Face> = {
  focus: { brows: [0, 5, 5, 0], open: 0.92, mouth: 'M285,249 Q300,250 315,249' },
  annoyed: { brows: [-3, 10, 10, -3], open: 0.8, mouth: 'M284,253 Q300,244 316,253' },
  tired: { brows: [4, -3, -3, 4], open: 0.45, mouth: 'M286,251 Q300,249 314,251', bags: true },
  bored: { brows: [2, 1, 1, 2], open: 0.5, mouth: 'M287,250 Q300,250 313,250', bags: true },
  smirk: { brows: [1, 2, 0, -5], open: 0.62, mouth: 'M284,249 Q303,253 318,242' },
  calm: { brows: [1, 0, 0, 1], open: 0.55, mouth: 'M284,246 Q300,255 316,246' },
  knowing: { brows: [2, 3, -1, -7], open: 0.6, mouth: 'M285,249 Q304,252 318,243' },
};

const Eye: React.FC<{ cx: number; open: number; look: [number, number]; id: string; side: 1 | -1 }> = ({ cx, open, look, id, side }) => {
  const cy = 182;
  const ry = Math.max(0.8, 9.5 * open);
  return (
    <g>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={15} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={15} ry={ry} fill="#f3ece6" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + look[0] * 6} cy={cy + 1 + look[1] * 4} r={7.4} fill="#2a1710" />
        <circle cx={cx + look[0] * 6} cy={cy + 1 + look[1] * 4} r={3.6} fill="#0b0605" />
        <circle cx={cx + look[0] * 6 + 2.6} cy={cy - 2 + look[1] * 4} r={2.1} fill="#fff" opacity={0.9} />
      </g>
      {/* upper lid line, heavier at the outer corner */}
      <path d={`M${cx - 16 * side},${cy + 1} Q${cx},${cy - ry - 3.5} ${cx + 16 * side},${cy - 1}`} fill="none" stroke={C.ink} strokeWidth={3.6} strokeLinecap="round" />
    </g>
  );
};

export const Gamer: React.FC<Props> = ({
  expr = 'focus', blink = 0, look = [0, 0], lean = 0, slump = 0, breathe = 0, tap = 0, headphones = 'neck',
  glow = C.cyan, glowAmount = 1, phoneDown = 0, mouthOpen = 0, idPrefix = 'g',
}) => {
  const f = FACES[expr];
  const open = f.open * (1 - blink);
  const [lo, li, ri, ro] = f.brows;
  const by = 158;
  const phoneY = 455 + phoneDown * 120;
  const handY = phoneY + 47;
  const thumb = tap * 4;
  const id = (s: string) => `${idPrefix}-${s}`;
  return (
    <g transform={`rotate(${lean} 300 760) translate(0 ${slump * 38})`}>
      <defs>
        <radialGradient id={id('glow')} cx="50%" cy="80%" r="60%">
          <stop offset="0%" stopColor={glow} stopOpacity={0.2 * glowAmount} />
          <stop offset="100%" stopColor={glow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id('hood')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.hoodieLight} />
          <stop offset="55%" stopColor={C.hoodie} />
          <stop offset="100%" stopColor={C.hoodieShade} />
        </linearGradient>
        <clipPath id={id('face')}>
          <path d="M232,150 C232,95 262,70 300,70 C338,70 368,95 368,150 L366,205 C362,250 335,281 300,283 C265,281 238,250 234,205 Z" />
        </clipPath>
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

      {/* head */}
      <g>
        <ellipse cx={233} cy={186} rx={13} ry={22} fill={C.skinShade} stroke={C.ink} strokeWidth={4} />
        <ellipse cx={367} cy={186} rx={13} ry={22} fill={C.skinShade} stroke={C.ink} strokeWidth={4} />
        <path d="M232,150 C232,95 262,70 300,70 C338,70 368,95 368,150 L366,205 C362,250 335,281 300,283 C265,281 238,250 234,205 Z" fill={C.skin} stroke={C.ink} strokeWidth={5} />
        <g clipPath={`url(#${id('face')})`}>
          {/* cheek shadow on the far side, the phone's light from below, a magenta rim from the room */}
          <path d="M334,90 C372,110 372,230 330,286 L380,286 L380,80 Z" fill={C.skinShade} opacity={0.55} />
          <rect x={220} y={60} width={160} height={240} fill={`url(#${id('glow')})`} />
          <path d="M365,120 C368,180 362,230 340,262" stroke={C.magenta} strokeWidth={5} fill="none" opacity={0.5} />
        </g>
        {/* hair: short on the sides, volume on top, a fringe that falls to the right */}
        <path d="M226,168 C214,104 246,50 304,46 C356,44 390,86 380,156 C374,132 364,116 350,106 C336,120 306,126 276,116 C258,122 242,140 234,168 Z" fill={C.hair} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M276,116 C292,104 318,98 340,104 C330,90 300,84 270,96 Z" fill="#2a2433" opacity={0.8} />
        <path d="M232,150 C230,130 234,118 240,110" stroke="#2c2735" strokeWidth={6} fill="none" opacity={0.6} />
        {/* brows */}
        <path d={`M254,${by + lo} Q270,${by - 6 + (lo + li) / 2} 288,${by + li}`} stroke={C.hair} strokeWidth={7.5} fill="none" strokeLinecap="round" />
        <path d={`M312,${by + ri} Q330,${by - 6 + (ri + ro) / 2} 346,${by + ro}`} stroke={C.hair} strokeWidth={7.5} fill="none" strokeLinecap="round" />
        {/* eyes */}
        <Eye cx={271} open={open} look={look} id={id('el')} side={-1} />
        <Eye cx={329} open={open} look={look} id={id('er')} side={1} />
        {f.bags && (
          <g opacity={0.5}>
            <path d="M258,196 Q271,203 284,196" stroke={C.skinShade} strokeWidth={3} fill="none" />
            <path d="M316,196 Q329,203 342,196" stroke={C.skinShade} strokeWidth={3} fill="none" />
          </g>
        )}
        {/* nose */}
        <path d="M301,192 C297,210 293,221 298,226 C302,229 307,228 310,224" stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* mouth */}
        <path d={f.mouth} stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {mouthOpen > 0.01 && <ellipse cx={300} cy={252} rx={6 + 4 * mouthOpen} ry={1 + 6 * mouthOpen} fill="#3a1a17" stroke={C.ink} strokeWidth={3} />}
      </g>

      {/* headphones on the ears (scene 5: the world goes quiet) */}
      {headphones === 'on' && (
        <g>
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

      {/* phone (back to camera) */}
      <g>
        <rect x={198} y={phoneY - 6} width={204} height={106} rx={20} fill={glow} opacity={0.12 * glowAmount} />
        <rect x={204} y={phoneY} width={192} height={94} rx={16} fill="#11121d" stroke={C.ink} strokeWidth={4} />
        <rect x={212} y={phoneY + 6} width={176} height={82} rx={11} fill="none" stroke="#2a2e4a" strokeWidth={2} />
        <rect x={352} y={phoneY + 12} width={26} height={44} rx={9} fill="#1b1d2c" stroke="#33374f" strokeWidth={2} />
        <circle cx={365} cy={phoneY + 24} r={6} fill="#07070c" stroke="#3c4160" strokeWidth={2} />
        <circle cx={365} cy={phoneY + 43} r={6} fill="#07070c" stroke="#3c4160" strokeWidth={2} />
        {/* screen light escaping over the top edge */}
        <path d={`M214,${phoneY + 1} L386,${phoneY + 1}`} stroke={glow} strokeWidth={2.5} opacity={0.8 * glowAmount} />
      </g>

      {/* hands around the phone's ends, thumbs over the top edge */}
      <g>
        <path d={`M186,${handY - 30} C202,${handY - 44} 230,${handY - 40} 236,${handY - 18} L238,${handY + 26} C232,${handY + 44} 200,${handY + 46} 186,${handY + 30} Z`} fill={C.skin} stroke={C.ink} strokeWidth={4} />
        <path d={`M414,${handY - 30} C398,${handY - 44} 370,${handY - 40} 364,${handY - 18} L362,${handY + 26} C368,${handY + 44} 400,${handY + 46} 414,${handY + 30} Z`} fill={C.skin} stroke={C.ink} strokeWidth={4} />
        <ellipse cx={244} cy={phoneY + 4 + thumb} rx={15} ry={10} fill={C.skinLight} stroke={C.ink} strokeWidth={3.5} transform={`rotate(-12 244 ${phoneY + 4})`} />
        <ellipse cx={356} cy={phoneY + 4 + (tap > 0.5 ? 0 : thumb)} rx={15} ry={10} fill={C.skinLight} stroke={C.ink} strokeWidth={3.5} transform={`rotate(12 356 ${phoneY + 4})`} />
      </g>
    </g>
  );
};
