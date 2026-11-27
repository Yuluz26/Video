import React from 'react';
import { C } from '../theme';

// One face for the whole cast, drawn around (0,0) = centre of the face (about 150 × 210 px at scale 1).
// Webtoon proportions: a soft V jaw, almond eyes with a heavy lash line and a bright iris, tapered brows,
// a nose that is only a shadow, a small mouth. Hair, headwear and expression are props, so "kita" and every
// other player share the same drawing quality.

export type Hair = 'crop' | 'side' | 'spiky' | 'curly' | 'cap' | 'tudung';
export type Mouth = 'flat' | 'frown' | 'smirk' | 'smile' | 'soft' | 'open' | 'grit' | 'shout' | 'wavy';

export type Face = {
  brows: [number, number, number, number]; // left outer, left inner, right inner, right outer (dy, + = down)
  open: number; // eye openness 0..1.2
  mouth: Mouth;
  bags?: boolean;
};

type Props = {
  face: Face;
  skin: string;
  shade: string;
  hair: Hair;
  hairColor: string;
  accent?: string; // cap / tudung colour
  blink?: number;
  look?: [number, number];
  lashes?: boolean;
  glasses?: boolean;
  blush?: number;
  rim?: string; // a coloured rim light on the right edge
  glow?: string; // phone light from below
  glowAmount?: number;
  mouthOpen?: number;
  id: string;
};

export const FACE_PATH = 'M-70,-36 C-72,-92 -40,-116 0,-116 C40,-116 72,-92 70,-36 L67,12 C62,52 36,82 0,90 C-36,82 -62,52 -67,12 Z';

const Eye: React.FC<{ s: 1 | -1; open: number; look: [number, number]; id: string; lashes: boolean; shade: string }> = ({ s, open, look, id, lashes, shade }) => {
  const d = (1 - Math.min(1, open)) * 11; // how far the upper lid has come down
  const big = Math.max(1, open);
  const lid = `M-18,1 C-11,${-10 + d} 10,${-12 + d} 19,${-3 + d * 0.5}`;
  return (
    <g transform={`translate(${30 * s} 4) scale(${s * big} ${big})`}>
      <clipPath id={`${id}-lid`}>
        <path d={`M-22,14 L-18,1 C-11,${-10 + d} 10,${-12 + d} 19,${-3 + d * 0.5} L22,14 Z`} />
      </clipPath>
      <clipPath id={`${id}-ball`}>
        <path d="M-17,1 C-11,-10 10,-12 18,-3 C11,7 -9,8 -17,1 Z" />
      </clipPath>
      {open > 0.08 && (
        <g clipPath={`url(#${id}-lid)`}>
          <path d="M-17,1 C-11,-10 10,-12 18,-3 C11,7 -9,8 -17,1 Z" fill="#f6f1ec" />
          <g clipPath={`url(#${id}-ball)`}>
            {/* iris: dark brown, lighter at the bottom, with a pupil and two catchlights */}
            <circle cx={look[0] * 5 * s} cy={-1 + look[1] * 3} r={8.8} fill="#4a2c1a" />
            <circle cx={look[0] * 5 * s} cy={-3 + look[1] * 3} r={8.8} fill="#1f120b" opacity={0.75} />
            <circle cx={look[0] * 5 * s} cy={-1 + look[1] * 3} r={4.2} fill="#070403" />
            <circle cx={look[0] * 5 * s + 3.2} cy={-4.5 + look[1] * 3} r={2.6} fill="#fff" />
            <circle cx={look[0] * 5 * s - 2.8} cy={3 + look[1] * 3} r={1.2} fill="#fff" opacity={0.8} />
            {/* shadow of the lid across the top of the eye */}
            <path d={`M-20,${-12 + d} L20,${-12 + d} L20,${-5 + d} C8,${-7 + d} -8,${-6 + d} -20,${-3 + d} Z`} fill="#000" opacity={0.18} />
          </g>
        </g>
      )}
      {/* lash line: heavy, thickest toward the outer corner, with a little flick */}
      <path d={lid} fill="none" stroke={C.ink} strokeWidth={4.6} strokeLinecap="round" />
      <path d={`M14,${-6 + d * 0.6} L22,${-9 + d * 0.5}`} stroke={C.ink} strokeWidth={3.6} strokeLinecap="round" />
      {lashes && (
        <g stroke={C.ink} strokeWidth={2.4} strokeLinecap="round">
          <path d={`M17,${-5 + d * 0.5} L23,${-12 + d * 0.5}`} />
          <path d={`M11,${-9 + d * 0.7} L15,${-16 + d * 0.7}`} />
        </g>
      )}
      {/* crease and lower lid */}
      {open > 0.55 && <path d="M-11,-14 C-2,-18 10,-17 16,-11" fill="none" stroke={shade} strokeWidth={2} opacity={0.65} />}
      {open > 0.2 && <path d="M-13,5.5 C-5,8.5 6,8 13,3.5" fill="none" stroke={shade} strokeWidth={1.6} opacity={0.7} />}
    </g>
  );
};

const Brow: React.FC<{ s: 1 | -1; inner: number; outer: number; color: string }> = ({ s, inner, outer, color }) => {
  const iy = -26 + inner;
  const oy = -26 + outer;
  const mx = 31;
  const my = (iy + oy) / 2 - 6;
  return (
    <path
      transform={`scale(${s} 1)`}
      d={`M12,${iy - 4} Q${mx},${my - 5} 50,${oy - 1} Q${mx},${my + 2} 12,${iy + 4} Z`}
      fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round"
    />
  );
};

const MOUTH: Record<Mouth, (k: number) => React.ReactNode> = {
  flat: () => <path d="M-11,60 Q0,61.5 11,60" stroke={C.ink} strokeWidth={3.6} fill="none" strokeLinecap="round" />,
  frown: () => <path d="M-12,63 Q0,56 12,63" stroke={C.ink} strokeWidth={3.6} fill="none" strokeLinecap="round" />,
  smirk: () => <path d="M-10,61 Q3,64 14,55" stroke={C.ink} strokeWidth={3.6} fill="none" strokeLinecap="round" />,
  smile: () => (
    <g>
      <path d="M-15,56 Q0,70 15,56 Q0,63 -15,56 Z" fill="#fff" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    </g>
  ),
  soft: () => <path d="M-12,58 Q0,65 12,58" stroke={C.ink} strokeWidth={3.6} fill="none" strokeLinecap="round" />,
  open: () => (
    <g>
      <ellipse cx={0} cy={63} rx={9} ry={11} fill="#3b1512" stroke={C.ink} strokeWidth={3} />
      <ellipse cx={0} cy={69} rx={5} ry={3.5} fill="#c45b5b" />
    </g>
  ),
  grit: () => (
    <g>
      <rect x={-16} y={55} width={32} height={12} rx={4} fill="#f4efe6" stroke={C.ink} strokeWidth={3} />
      <path d="M-8,55 L-8,67 M0,55 L0,67 M8,55 L8,67" stroke={C.ink} strokeWidth={1.6} />
    </g>
  ),
  shout: () => (
    <g>
      <path d="M-17,54 Q0,48 17,54 L13,72 Q0,77 -13,72 Z" fill="#3b1512" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-13,55 Q0,51 13,55 L13,58 L-13,58 Z" fill="#f4efe6" />
    </g>
  ),
  wavy: () => <path d="M-12,62 Q-6,57 0,61 Q6,66 12,59" stroke={C.ink} strokeWidth={3.4} fill="none" strokeLinecap="round" />,
};

const HairBack: React.FC<{ hair: Hair; color: string; accent: string }> = ({ hair, color }) => {
  if (hair === 'curly') {
    return (
      <g fill={color} stroke={C.ink} strokeWidth={3.5}>
        {[[-62, -70], [-34, -104], [2, -116], [38, -104], [64, -74], [-74, -30], [76, -30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} />)}
      </g>
    );
  }
  return null;
};

const HairFront: React.FC<{ hair: Hair; color: string; accent: string }> = ({ hair, color, accent }) => {
  const shine = <path d="M-34,-116 C-10,-128 24,-126 46,-110" stroke="#fff" strokeWidth={7} fill="none" opacity={0.12} strokeLinecap="round" />;
  switch (hair) {
    case 'crop':
      return (
        <g>
          {/* volume on top, short at the sides, a textured fringe swept to his left */}
          <path d="M-80,-8 C-94,-84 -58,-142 6,-142 C70,-142 98,-90 82,-10 C76,-40 68,-58 56,-68 C32,-78 -24,-80 -58,-66 C-70,-52 -76,-32 -80,-8 Z" fill={color} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M-68,-44 C-58,-98 6,-112 64,-78 C56,-66 46,-60 36,-56 L34,-68 C24,-54 10,-48 -6,-46 L-2,-60 C-16,-48 -32,-44 -46,-44 L-42,-56 C-52,-50 -60,-46 -68,-44 Z" fill={color} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M-80,-12 L-71,-14 L-69,10 L-76,8 Z M80,-12 L71,-14 L69,10 L76,8 Z" fill={color} />
          <path d="M-20,-96 C-4,-104 18,-102 34,-92" stroke="#3a3346" strokeWidth={4} fill="none" strokeLinecap="round" />
          {shine}
        </g>
      );
    case 'side':
      return (
        <g>
          <path d="M-80,-6 C-92,-88 -50,-140 10,-138 C70,-136 96,-86 80,-8 C70,-50 50,-72 20,-80 L24,-64 C0,-74 -40,-72 -62,-56 C-72,-44 -78,-26 -80,-6 Z" fill={color} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M14,-130 C8,-110 10,-92 20,-80" stroke="#3a3346" strokeWidth={3} fill="none" />
          {shine}
        </g>
      );
    case 'spiky':
      return (
        <g>
          <path d="M-80,-10 L-92,-70 L-66,-62 L-70,-112 L-40,-90 L-24,-140 L0,-104 L24,-140 L38,-92 L70,-114 L64,-64 L92,-70 L80,-10 C70,-46 50,-66 20,-72 L10,-58 L-2,-72 L-16,-58 L-26,-72 C-52,-64 -72,-44 -80,-10 Z" fill={color} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          {shine}
        </g>
      );
    case 'curly':
      return (
        <g fill={color} stroke={C.ink} strokeWidth={3.5}>
          {[[-50, -82], [-20, -96], [14, -96], [46, -84], [-66, -52], [66, -52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} />)}
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M-80,-14 L-72,-16 L-70,8 L-77,6 Z M80,-14 L72,-16 L70,8 L77,6 Z" fill={color} />
          <path d="M-78,-44 C-84,-112 -40,-142 4,-142 C52,-142 86,-110 80,-44 Z" fill={accent} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-20,-140 C-24,-110 -22,-70 -20,-44 M24,-140 C28,-110 26,-70 24,-44" stroke="rgba(0,0,0,0.18)" strokeWidth={3} fill="none" />
          <path d="M60,-58 C100,-64 134,-54 146,-36 C112,-30 82,-34 60,-40 Z" fill={accent} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-80,-44 L82,-44" stroke={C.ink} strokeWidth={4} />
          <circle cx={2} cy={-140} r={6} fill={accent} stroke={C.ink} strokeWidth={3} />
        </g>
      );
    case 'tudung':
      return (
        <g>
          {/* the front of the tudung framing the forehead, with a soft fold */}
          <path d="M-76,-26 C-80,-104 -40,-134 0,-134 C40,-134 80,-104 76,-26 C68,-78 40,-100 0,-100 C-40,-100 -68,-78 -76,-26 Z" fill={accent} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M-56,-96 C-30,-116 30,-116 56,-96" stroke="#fff" strokeWidth={5} fill="none" opacity={0.18} strokeLinecap="round" />
        </g>
      );
  }
};

export const Head: React.FC<Props> = ({ face, skin, shade, hair, hairColor, accent = C.cyan, blink = 0, look = [0, 0], lashes = false, glasses = false, blush = 0, rim, glow, glowAmount = 1, mouthOpen = 0, id }) => {
  const open = face.open * (1 - blink);
  const [lo, li, ri, ro] = face.brows;
  const browColor = hair === 'tudung' || hair === 'cap' ? '#2a1b14' : hairColor;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-face`}>
          <path d={FACE_PATH} />
        </clipPath>
        {glow && (
          <radialGradient id={`${id}-glow`} cx="50%" cy="95%" r="65%">
            <stop offset="0%" stopColor={glow} stopOpacity={0.22 * glowAmount} />
            <stop offset="100%" stopColor={glow} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <HairBack hair={hair} color={hairColor} accent={accent} />
      {hair !== 'tudung' && (
        <g>
          <ellipse cx={-69} cy={6} rx={11} ry={19} fill={shade} stroke={C.ink} strokeWidth={3.5} />
          <ellipse cx={69} cy={6} rx={11} ry={19} fill={shade} stroke={C.ink} strokeWidth={3.5} />
          <path d="M-70,-2 C-74,4 -72,12 -68,16 M70,-2 C74,4 72,12 68,16" stroke={C.ink} strokeWidth={2} fill="none" opacity={0.5} />
        </g>
      )}
      <path d={FACE_PATH} fill={skin} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <g clipPath={`url(#${id}-face)`}>
        {/* form shadow down the right side and under the cheekbone */}
        <path d="M36,-110 C82,-64 78,40 26,96 L90,96 L90,-120 Z" fill={shade} opacity={0.42} />
        <path d="M-60,30 C-50,56 -30,74 -6,84" stroke={shade} strokeWidth={8} fill="none" opacity={0.25} />
        {glow && <rect x={-80} y={-120} width={160} height={220} fill={`url(#${id}-glow)`} />}
        {rim && <path d="M68,-60 C70,0 62,40 36,76" stroke={rim} strokeWidth={5} fill="none" opacity={0.55} />}
        {blush > 0 && (
          <g opacity={blush}>
            <ellipse cx={-38} cy={30} rx={14} ry={7} fill="#ff8a8a" opacity={0.35} />
            <ellipse cx={38} cy={30} rx={14} ry={7} fill="#ff8a8a" opacity={0.35} />
          </g>
        )}
      </g>
      <HairFront hair={hair} color={hairColor} accent={accent} />
      <Brow s={-1} inner={li} outer={lo} color={browColor} />
      <Brow s={1} inner={ri} outer={ro} color={browColor} />
      <Eye s={-1} open={open} look={look} id={`${id}-el`} lashes={lashes} shade={shade} />
      <Eye s={1} open={open} look={look} id={`${id}-er`} lashes={lashes} shade={shade} />
      {face.bags && (
        <g opacity={0.45}>
          <path d="M-42,16 Q-30,21 -18,16" stroke={shade} strokeWidth={2.5} fill="none" />
          <path d="M18,16 Q30,21 42,16" stroke={shade} strokeWidth={2.5} fill="none" />
        </g>
      )}
      {glasses && (
        <g fill="rgba(180,220,255,0.08)" stroke={C.ink} strokeWidth={3.5}>
          <rect x={-54} y={-12} width={46} height={32} rx={11} />
          <rect x={8} y={-12} width={46} height={32} rx={11} />
          <path d="M-8,2 Q0,-3 8,2 M-54,0 L-68,-4 M54,0 L68,-4" fill="none" />
        </g>
      )}
      {/* nose: a shadow and a hint of the tip */}
      <path d="M4,14 C8,28 7,36 1,40" stroke={shade} strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d="M-6,40 Q0,43 6,40" stroke={shade} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
      {MOUTH[face.mouth](mouthOpen)}
      {mouthOpen > 0.01 && <ellipse cx={0} cy={62} rx={5 + 4 * mouthOpen} ry={1 + 6 * mouthOpen} fill="#3b1512" stroke={C.ink} strokeWidth={2.5} />}
      {['flat', 'soft', 'smirk', 'frown', 'wavy'].includes(face.mouth) && <path d="M-6,68 Q0,70.5 6,68" stroke={shade} strokeWidth={2} fill="none" opacity={0.55} />}
    </g>
  );
};
