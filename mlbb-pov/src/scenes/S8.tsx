import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { clamp, easeOut, ramp, useSpringAt, useT } from '../anim';
import { DeskSet } from '../Set';
import { SceneShell, Sfx, Svg } from '../Shell';
import { C, DISPLAY } from '../theme';
import { cues, scene } from '../timeline';

// 08 · Penutup — calm, a small smile, still playing. The camera pulls back until his room is one window in a
// block of flats at night; on "bukan kita seorang je" other windows light up with the same phone glow.
// Fade to black, then the line.

const S = scene('s8');
const q = cues(S);
const COLS = [-2, -1, 0, 1, 2];
const ROWS = [-3, -2, -1, 0, 1, 2, 3];
const DX = 1500;
const DY = 2500;

const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 7.3) * 43758.5453;
  return x - Math.floor(x);
};

// Another flat: dark room, someone in a chair, a phone lighting their face. `lit` 0..1.
const Flat: React.FC<{ x: number; y: number; lit: number; warm: boolean; seed: number; t: number }> = ({ x, y, lit, warm, seed, t }) => {
  const sx = 540 + (rand(seed) - 0.5) * 300;
  const flicker = 0.85 + 0.15 * Math.sin(t * 6 + seed);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={1080} height={1920} fill={warm ? '#2a1a14' : '#0c0e1e'} />
      <rect width={1080} height={1920} fill={warm ? '#ffb070' : C.magenta} opacity={warm ? 0.12 : 0.05 * lit} />
      {/* LED line in their room too, once they are on */}
      <rect x={0} y={250} width={1080} height={8} fill={seed % 2 ? C.cyan : C.magenta} opacity={0.6 * lit} />
      <g transform={`translate(${sx} 0)`}>
        <rect x={-260} y={700} width={520} height={1000} rx={120} fill="#05060c" opacity={0.85} />
        <circle cx={0} cy={720} r={120} fill="#05060c" />
        <path d="M-280,1300 C-260,980 -140,900 0,900 C140,900 260,980 280,1300 Z" fill="#05060c" />
        <ellipse cx={0} cy={1100} rx={260} ry={200} fill={C.cyan} opacity={0.22 * lit * flicker} />
        <rect x={-110} y={1060} width={220} height={100} rx={18} fill={C.cyan} opacity={0.75 * lit * flicker} />
      </g>
      <rect x={0} y={1400} width={1080} height={520} fill="#070812" opacity={0.9} />
    </g>
  );
};

export const S8: React.FC = () => {
  const t = useT();
  const sp = useSpringAt();
  const tBukan = q.inLine(3, 'bukan');
  const tEnd = q.line(3).end;
  const blackAt = tEnd + 0.4;

  // camera: close on the face → the room → the building
  const z = interpolate(t, [0, 5.5, 10.5, tEnd], [1.75, 1.0, 0.42, 0.15], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fy = interpolate(t, [0, 5.5], [690, 960], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tx = 540 - 540 * z;
  const ty = 960 - fy * z;
  const black = ramp(t, blackAt, blackAt + 0.7);
  const smile = t > 2.0;

  // final line
  const words = [
    { w: 'YOUR', at: blackAt + 0.8, row: 0, color: C.text },
    { w: 'TRYHARD', at: blackAt + 1.05, row: 0, color: C.magenta },
    { w: 'IS OUR', at: blackAt + 1.6, row: 1, color: C.text },
    { w: 'CASUAL.', at: blackAt + 2.0, row: 2, color: C.gold },
  ];

  return (
    <SceneShell scene={S} n={8}>
      <AbsoluteFill style={{ opacity: 1 - black }}>
        <AbsoluteFill style={{ background: '#05060d' }} />
        {/* our room, under the same camera as the facade */}
        <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
          <DeskSet pose={{ expr: smile ? 'calm' : 'focus', tapping: true, slump: 0.35, look: [0.1, 0.7], lean: -1.5 }} />
        </AbsoluteFill>
        {z < 1.02 && (
          <Svg>
            <g transform={`translate(${tx} ${ty}) scale(${z})`}>
              {COLS.flatMap((c) => ROWS.map((r) => {
                if (c === 0 && r === 0) return null;
                const seed = (c + 5) * 13 + (r + 7) * 7;
                const order = Math.abs(c) + Math.abs(r) + rand(seed) * 2;
                const lit = rand(seed + 3) > 0.25 ? ramp(t, tBukan + order * 0.22, tBukan + order * 0.22 + 0.3) : 0;
                return <Flat key={`${c},${r}`} x={c * DX} y={r * DY} lit={lit} warm={rand(seed + 11) > 0.78} seed={seed} t={t} />;
              }))}
              {/* the building: wall with every window cut out */}
              <path
                fillRule="evenodd"
                fill="#121428"
                d={[
                  `M${-2 * DX - 900},${-3 * DY - 900} H${2 * DX + 1980} V${3 * DY + 2820} H${-2 * DX - 900} Z`,
                  ...COLS.flatMap((c) => ROWS.map((r) => `M${c * DX},${r * DY} h1080 v1920 h-1080 Z`)),
                ].join(' ')}
              />
              {/* frames and ledges */}
              {COLS.flatMap((c) => ROWS.map((r) => (
                <g key={`f${c},${r}`}>
                  <rect x={c * DX - 30} y={r * DY - 30} width={1140} height={1980} fill="none" stroke="#1d2142" strokeWidth={60} />
                  <rect x={c * DX - 90} y={r * DY + 1950} width={1260} height={70} fill="#1a1d3a" />
                </g>
              )))}
              {/* floor lines */}
              {ROWS.map((r) => <rect key={`l${r}`} x={-2 * DX - 900} y={r * DY + 2200} width={4 * DX + 2880} height={24} fill="#0d0f20" />)}
            </g>
          </Svg>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, paddingBottom: 120 }}>
        {[0, 1, 2].map((row) => (
          <div key={row} style={{ display: 'flex', gap: 28 }}>
            {words.filter((w) => w.row === row).map((w) => {
              const k = sp(w.at, { damping: 14, stiffness: 160 });
              const big = w.w === 'CASUAL.';
              return (
                <span
                  key={w.w}
                  style={{
                    fontFamily: DISPLAY, fontSize: big ? 230 : 150, lineHeight: 1.02, color: w.color, letterSpacing: big ? 4 : 2,
                    opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 60}px) scale(${big ? 0.9 + 0.1 * k : 1})`, display: 'inline-block',
                  }}
                >
                  {w.w}
                </span>
              );
            })}
          </div>
        ))}
        <div style={{ height: 6, width: 520 * interpolate(t, [blackAt + 2.3, blackAt + 3.0], [0, 1], { ...clamp, easing: easeOut }), background: C.gold, marginTop: 26 }} />
      </AbsoluteFill>
      {[0.8, 1.6, 2.5, 3.6, 4.9, 6.3, 7.9].map((at, i) => <Sfx key={i} at={at} name="tap" volume={0.22 - i * 0.02} />)}
      <Sfx at={tBukan} name="whoosh" volume={0.2} rate={0.7} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={`p${i}`} at={tBukan + 0.3 + i * 0.35} name="ping" volume={0.1} rate={0.8 + i * 0.1} />)}
      <Sfx at={words[1].at} name="tick" volume={0.4} />
      <Sfx at={words[3].at - 0.05} name="impact" volume={0.55} />
    </SceneShell>
  );
};
