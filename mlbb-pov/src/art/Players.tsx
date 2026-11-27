import React from 'react';
import { C } from '../theme';
import { PhoneGrip } from './PhoneGrip';

// Other players: head-and-shoulders, in a 400×460 box (shoulders at the bottom). One drawing, varied by
// skin, hair, clothes and face, so the cast reads as different people in the same style as "kita".

export type PExpr = 'amazed' | 'confused' | 'frustrated' | 'raging' | 'neutral' | 'sweat';
export type Look = { skin: string; shade: string; hair: 'cap' | 'tudung' | 'spiky' | 'curly' | 'side'; hairColor: string; shirt: string; accent: string; glasses?: boolean };

export const CAST: Record<string, Look> = {
  danial: { skin: '#c48a5e', shade: '#9a6440', hair: 'cap', hairColor: '#17131a', shirt: '#3c4a8a', accent: '#ff8a3d' },
  aisyah: { skin: '#d9a47c', shade: '#b07c58', hair: 'tudung', hairColor: '#2f6f73', shirt: '#2a2f52', accent: '#7ff0e0' },
  kumar: { skin: '#8a5a3c', shade: '#6a4229', hair: 'curly', hairColor: '#120f14', shirt: '#5a2d4a', accent: C.gold, glasses: true },
  wei: { skin: '#e3bb92', shade: '#c09370', hair: 'spiky', hairColor: '#1b1720', shirt: '#2d5a48', accent: C.cyan },
  hafiz: { skin: '#b07a50', shade: '#8c5a36', hair: 'side', hairColor: '#120e12', shirt: '#4a2a2a', accent: C.magenta },
};

const FACE = 'M140,170 C140,108 168,80 200,80 C232,80 260,108 260,170 L258,214 C254,252 230,276 200,278 C170,276 146,252 142,214 Z';

export const Player: React.FC<{ look: Look; expr?: PExpr; blink?: number; id: string; phone?: boolean; shake?: number }> = ({ look, expr = 'neutral', blink = 0, id, phone = true, shake = 0 }) => {
  const wide = expr === 'amazed';
  const squint = expr === 'frustrated' || expr === 'raging';
  const open = (wide ? 1.25 : squint ? 0.5 : 0.9) * (1 - blink);
  const brow = {
    amazed: [-12, -12, -12, -12],
    confused: [-10, -4, 6, 4],
    frustrated: [-2, 10, 10, -2],
    raging: [-6, 14, 14, -6],
    neutral: [0, 0, 0, 0],
    sweat: [4, -6, -6, 4],
  }[expr];
  const by = 150;
  const eye = (cx: number, k: string) => (
    <g>
      <clipPath id={`${id}-${k}`}>
        <ellipse cx={cx} cy={180} rx={14} ry={Math.max(0.8, 10 * open)} />
      </clipPath>
      <ellipse cx={cx} cy={180} rx={14} ry={Math.max(0.8, 10 * open)} fill="#f5efe9" />
      <g clipPath={`url(#${id}-${k})`}>
        <circle cx={cx} cy={181} r={wide ? 6 : 7} fill="#1c110c" />
        <circle cx={cx + 2.5} cy={178} r={2.2} fill="#fff" />
      </g>
      <path d={`M${cx - 15},181 Q${cx},${180 - 10 * open - 4} ${cx + 15},181`} stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>
  );
  const mouth = {
    amazed: <ellipse cx={200} cy={240} rx={13} ry={16} fill="#3a1714" stroke={C.ink} strokeWidth={4} />,
    confused: <path d="M184,242 Q192,236 200,242 Q208,248 216,240" stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    frustrated: (
      <g>
        <rect x={180} y={232} width={40} height={16} rx={5} fill="#f4efe6" stroke={C.ink} strokeWidth={4} />
        <path d="M190,232 L190,248 M200,232 L200,248 M210,232 L210,248" stroke={C.ink} strokeWidth={2.5} />
      </g>
    ),
    raging: <path d="M178,236 Q200,226 222,236 L218,256 Q200,262 182,256 Z" fill="#3a1714" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />,
    neutral: <path d="M186,240 Q200,244 214,240" stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
    sweat: <path d="M186,244 Q200,236 214,244" stroke={C.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />,
  }[expr];
  const jitter = shake ? Math.sin(shake * 60) * 3 : 0;
  return (
    <g transform={`translate(${jitter} 0)`}>
      {/* shoulders */}
      <path d="M60,460 C66,360 120,322 200,318 C280,322 334,360 340,460 Z" fill={look.shirt} stroke={C.ink} strokeWidth={5} />
      <path d="M170,322 L200,352 L230,322" fill="none" stroke={look.accent} strokeWidth={6} strokeLinejoin="round" />
      {/* tudung drapes over the shoulders, framing the face */}
      {look.hair === 'tudung' && (
        <path d="M124,190 C112,96 160,58 200,58 C240,58 288,96 276,190 C292,262 312,320 330,350 C290,340 240,330 200,330 C160,330 110,340 70,350 C88,320 108,262 124,190 Z" fill={look.hairColor} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      )}
      <path d="M178,262 L222,262 L226,322 C214,332 186,332 174,322 Z" fill={look.shade} stroke={C.ink} strokeWidth={4} />
      {look.hair !== 'tudung' && (
        <>
          <ellipse cx={141} cy={186} rx={12} ry={20} fill={look.shade} stroke={C.ink} strokeWidth={4} />
          <ellipse cx={259} cy={186} rx={12} ry={20} fill={look.shade} stroke={C.ink} strokeWidth={4} />
        </>
      )}
      <path d={FACE} fill={look.skin} stroke={C.ink} strokeWidth={5} />
      {expr === 'raging' && <path d={FACE} fill={C.lose} opacity={0.16} />}
      {look.hair === 'tudung' && <path d="M138,150 C150,98 180,84 200,84 C220,84 250,98 262,150 C250,118 226,104 200,104 C174,104 150,118 138,150 Z" fill={look.hairColor} stroke={C.ink} strokeWidth={4} />}
      {look.hair === 'cap' && (
        <g>
          <path d="M136,150 C132,92 170,66 204,66 C240,66 268,92 264,150 Z" fill={look.accent} stroke={C.ink} strokeWidth={5} />
          <path d="M250,140 C290,136 320,146 330,160 C300,164 270,160 250,156 Z" fill={look.accent} stroke={C.ink} strokeWidth={5} />
          <path d="M140,150 L264,150" stroke={C.ink} strokeWidth={5} />
        </g>
      )}
      {look.hair === 'spiky' && <path d="M136,168 L128,110 L156,124 L160,80 L186,108 L204,66 L218,106 L246,78 L248,120 L276,108 L264,168 C250,128 224,114 200,114 C176,114 150,128 136,168 Z" fill={look.hairColor} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />}
      {look.hair === 'curly' && (
        <g fill={look.hairColor} stroke={C.ink} strokeWidth={4}>
          {[[150, 118], [176, 92], [206, 84], [236, 96], [256, 124], [140, 148], [262, 152]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} />)}
          <path d="M140,150 C150,110 250,110 260,150 L260,128 C240,104 160,104 140,128 Z" stroke="none" />
        </g>
      )}
      {look.hair === 'side' && <path d="M134,170 C124,100 168,70 206,70 C250,70 276,100 266,160 C250,120 210,104 172,118 C156,124 144,142 134,170 Z" fill={look.hairColor} stroke={C.ink} strokeWidth={4} />}
      {/* brows */}
      <path d={`M166,${by + brow[0]} Q178,${by - 6 + (brow[0] + brow[1]) / 2} 190,${by + brow[1]}`} stroke={look.hair === 'tudung' ? '#2a1b14' : look.hairColor} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d={`M210,${by + brow[2]} Q222,${by - 6 + (brow[2] + brow[3]) / 2} 234,${by + brow[3]}`} stroke={look.hair === 'tudung' ? '#2a1b14' : look.hairColor} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      {eye(176, 'l')}
      {eye(224, 'r')}
      {look.glasses && (
        <g fill="none" stroke={C.ink} strokeWidth={4}>
          <rect x={154} y={164} width={44} height={32} rx={10} />
          <rect x={202} y={164} width={44} height={32} rx={10} />
          <path d="M198,178 L202,178" />
        </g>
      )}
      <path d="M201,192 C198,206 196,214 200,218 C203,220 207,219 209,216" stroke={look.shade} strokeWidth={4} fill="none" strokeLinecap="round" />
      {mouth}
      {(expr === 'sweat' || expr === 'frustrated') && <path d="M266,140 C262,152 258,160 264,166 C270,170 276,162 272,150 Z" fill="#9fe3ff" stroke={C.ink} strokeWidth={3} />}
      {expr === 'raging' && (
        <g stroke={C.lose} strokeWidth={5} strokeLinecap="round">
          <path d="M248,104 L262,90 M256,112 L276,106 M240,96 L246,78" />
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
