import React from 'react';
import { C } from '../theme';

// A phone held in landscape the way a MOBA is played, seen from in front of the player (the phone's back
// faces us): each hand cups one end, the palm under the bottom corner, middle and ring fingers spread across
// the back, the index finger resting on the top edge where the shoulder buttons would be. The thumbs are on
// the screen, out of sight. Shared by "kita" and every other player so the grip is the same everywhere.

export type Skin = { skin: string; shade: string; light: string };

type Props = {
  cx: number; // centre of the phone
  cy: number;
  w?: number; // phone width; height follows a 19.5:9 phone
  skin: Skin;
  glow?: string;
  glowAmount?: number;
  tap?: number; // 0..1, the hands press in as the thumbs tap
  tilt?: number; // degrees
};

const Finger: React.FC<{ x: number; y: number; len: number; th: number; rot: number; skin: Skin }> = ({ x, y, len, th, rot, skin }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={0} y={-th / 2} width={len} height={th} rx={th / 2} fill={skin.skin} stroke={C.ink} strokeWidth={3} />
    {/* nail-side knuckle crease */}
    <path d={`M${len * 0.42},${-th * 0.32} Q${len * 0.46},0 ${len * 0.42},${th * 0.32}`} stroke={skin.shade} strokeWidth={2} fill="none" />
  </g>
);

// One hand, drawn for the left end; the right hand is the same drawing mirrored.
const Hand: React.FC<{ w: number; h: number; skin: Skin; press: number }> = ({ w, h, skin, press }) => {
  const s = w / 192; // drawn at a 192 px phone, scaled for others
  const th = 15 * s;
  return (
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      {/* fingers across the back: middle and ring long, little finger tucked under */}
      <Finger x={-6 * s} y={h * 0.36} len={60 * s + press * 2} th={th} rot={-4} skin={skin} />
      <Finger x={-6 * s} y={h * 0.55} len={56 * s + press * 2} th={th} rot={-1} skin={skin} />
      <Finger x={-4 * s} y={h * 0.73} len={42 * s} th={th * 0.9} rot={3} skin={skin} />
      {/* the palm and heel of the hand under the end of the phone */}
      <path
        d={`M${-24 * s},${h * 0.14} C${-28 * s},${h * 0.5} ${-24 * s},${h + 10 * s} ${-4 * s},${h + 16 * s} C${10 * s},${h + 19 * s} ${20 * s},${h + 10 * s} ${18 * s},${h - 2 * s} L${4 * s},${h * 0.22} C${-6 * s},${h * 0.08} ${-20 * s},${h * 0.05} ${-24 * s},${h * 0.14} Z`}
        fill={skin.skin} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round"
      />
      <path d={`M${-17 * s},${h * 0.32} C${-19 * s},${h * 0.6} ${-16 * s},${h * 0.85} ${-6 * s},${h + 4 * s}`} stroke={skin.shade} strokeWidth={3 * s} fill="none" opacity={0.7} />
      {/* index finger along the top edge, lifting a little on each tap */}
      <g transform={`translate(${-14 * s} ${2 * s}) rotate(${-6 - press * 6})`}>
        <rect x={0} y={-th * 0.5} width={50 * s} height={th} rx={th / 2} fill={skin.light} stroke={C.ink} strokeWidth={3} />
      </g>
    </g>
  );
};

export const PhoneGrip: React.FC<Props> = ({ cx, cy, w = 192, skin, glow = C.cyan, glowAmount = 1, tap = 0, tilt = 0 }) => {
  const h = w * 0.49;
  const s = w / 192;
  const press = tap;
  return (
    <g transform={`translate(${cx} ${cy + press * 1.5}) rotate(${tilt})`}>
      {/* screen light spilling round the edges onto the hands */}
      <rect x={-w / 2 - 8 * s} y={-h / 2 - 8 * s} width={w + 16 * s} height={h + 16 * s} rx={22 * s} fill={glow} opacity={0.14 * glowAmount} />
      {/* the phone's back: case, camera block, a single line of light along the top edge */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={15 * s} fill="#11121d" stroke={C.ink} strokeWidth={4} />
      <rect x={-w / 2 + 8 * s} y={-h / 2 + 6 * s} width={w - 16 * s} height={h - 12 * s} rx={11 * s} fill="none" stroke="#262a44" strokeWidth={2} />
      <rect x={w / 2 - 54 * s} y={-h / 2 + 10 * s} width={26 * s} height={46 * s} rx={9 * s} fill="#1b1d2c" stroke="#353a55" strokeWidth={2} />
      <circle cx={w / 2 - 41 * s} cy={-h / 2 + 22 * s} r={6.5 * s} fill="#07070c" stroke="#3c4160" strokeWidth={2} />
      <circle cx={w / 2 - 41 * s} cy={-h / 2 + 43 * s} r={6.5 * s} fill="#07070c" stroke="#3c4160" strokeWidth={2} />
      <path d={`M${-w / 2 + 12 * s},${-h / 2 + 1} L${w / 2 - 12 * s},${-h / 2 + 1}`} stroke={glow} strokeWidth={2.5} opacity={0.85 * glowAmount} />
      <Hand w={w} h={h} skin={skin} press={press} />
      <g transform="scale(-1 1)">
        <Hand w={w} h={h} skin={skin} press={press * 0.6} />
      </g>
    </g>
  );
};
