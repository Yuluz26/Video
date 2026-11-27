import React from 'react';
import { C } from '../theme';

// An in-match view of a mobile MOBA on an 800×370 screen, drawn from the genre's conventions (a lane, a
// river, jungle, towers, minion waves, HP bars, joystick, skill buttons, minimap). Every unit and building is
// an original design; no game's map, heroes or interface art is reproduced.

const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const HpBar: React.FC<{ x: number; y: number; w: number; k: number; color: string; name?: string; mana?: boolean }> = ({ x, y, w, k, color, name, mana }) => (
  <g transform={`translate(${x - w / 2} ${y})`}>
    {name && <text x={w / 2} y={-6} textAnchor="middle" fontFamily="Plus Jakarta Sans" fontWeight={800} fontSize={11} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{name}</text>}
    <rect width={w} height={7} rx={2} fill="rgba(0,0,0,0.75)" />
    <rect x={1} y={1} width={(w - 2) * k} height={5} rx={1.5} fill={color} />
    {Array.from({ length: Math.floor(w / 10) - 1 }, (_, i) => <rect key={i} x={(i + 1) * 10} y={1} width={1} height={5} fill="rgba(0,0,0,0.5)" />)}
    {mana && <rect y={8} width={w * 0.8} height={3} rx={1} fill="#4aa8ff" />}
  </g>
);

// A hero seen from above at a slight angle: shadow, cape, body, head, weapon.
const Unit: React.FC<{ x: number; y: number; body: string; trim: string; hp: number; bar: string; name?: string; me?: boolean; face?: number; swing?: number; t: number }> = ({ x, y, body, trim, hp, bar, name, me, face = 1, swing = 0, t }) => (
  <g transform={`translate(${x} ${y})`}>
    {me && <ellipse cx={0} cy={4} rx={26} ry={10} fill="none" stroke={C.cyan} strokeWidth={2} opacity={0.8} />}
    <ellipse cx={0} cy={4} rx={18} ry={7} fill="rgba(0,0,0,0.45)" />
    <g transform={`scale(${face} 1) translate(0 ${Math.sin(t * 9) * 1})`}>
      <path d="M-12,-2 C-14,-18 -8,-30 0,-30 C8,-30 14,-18 12,-2 Z" fill={trim} stroke={C.ink} strokeWidth={2} />
      <rect x={-9} y={-24} width={18} height={20} rx={6} fill={body} stroke={C.ink} strokeWidth={2} />
      <circle cx={0} cy={-31} r={8} fill={body} stroke={C.ink} strokeWidth={2} />
      <rect x={-5} y={-33} width={10} height={3} rx={1} fill={me ? C.cyan : '#ffd0a0'} />
      <g transform={`rotate(${-40 + swing * 120} 8 -18)`}>
        <path d="M8,-18 L26,-34" stroke="#d8dcef" strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>
    <HpBar x={0} y={-52} w={46} k={hp} color={bar} name={name} mana={me} />
  </g>
);

const Minion: React.FC<{ x: number; y: number; ally: boolean; t: number; seed: number }> = ({ x, y, ally, t, seed }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t * 8 + seed)) * -2})`}>
    <ellipse cx={0} cy={3} rx={7} ry={3} fill="rgba(0,0,0,0.45)" />
    <circle cx={0} cy={-4} r={6} fill={ally ? '#3c7bd6' : '#c8413f'} stroke={C.ink} strokeWidth={1.5} />
    <rect x={-6} y={-15} width={12} height={2.5} fill="rgba(0,0,0,0.7)" />
    <rect x={-6} y={-15} width={12 * (0.4 + 0.6 * rand(seed))} height={2.5} fill={ally ? '#59b3ff' : '#ff5a5a'} />
  </g>
);

const Tower: React.FC<{ x: number; y: number; enemy: boolean; hp: number; t: number }> = ({ x, y, enemy, hp, t }) => {
  const c = enemy ? C.lose : C.cyan;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={30} ry={11} fill="rgba(0,0,0,0.5)" />
      <path d="M-22,4 L-16,-46 L16,-46 L22,4 Z" fill="#4a4d62" stroke={C.ink} strokeWidth={2.5} />
      <path d="M-16,-46 L-20,-56 L20,-56 L16,-46 Z" fill="#5c6078" stroke={C.ink} strokeWidth={2.5} />
      <path d="M-10,-26 L10,-26 M-12,-12 L12,-12" stroke="#33364a" strokeWidth={2} />
      <path d={`M0,${-84 + Math.sin(t * 2) * 3} L10,-68 L0,-58 L-10,-68 Z`} fill={c} stroke={C.ink} strokeWidth={2} />
      <circle cx={0} cy={-70} r={16} fill={c} opacity={0.18} />
      <HpBar x={0} y={-102} w={60} k={hp} color={enemy ? '#ff5a5a' : '#59b3ff'} />
    </g>
  );
};

export const InGame: React.FC<{ t: number; id: string; fighting?: number; hpMe?: number }> = ({ t, id, fighting = 1, hpMe = 0.7 }) => {
  // minion waves walking the lane (bottom-left → top-right for us)
  const lane = (s: number) => [90 + s * 640, 330 - s * 260];
  const wave = (k: number, ally: boolean) => {
    const meet = 0.55;
    const p = ally ? Math.min(meet - 0.02 * k, ((t * 0.05 + k * 0.03) % 1) * 0.6 + 0.15) : Math.max(meet + 0.02 * k, 0.95 - (((t * 0.05 + k * 0.03) % 1) * 0.45));
    const [x, y] = lane(p);
    return [x + (k % 2 ? 9 : -9), y + (k % 3) * 6 - 6];
  };
  const swing = Math.max(0, Math.sin(t * 7)) ** 8 * fighting;
  return (
    <g>
      <defs>
        <linearGradient id={`grass-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#24502f" />
          <stop offset="100%" stopColor="#173a24" />
        </linearGradient>
        <linearGradient id={`river-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1d5c7a" />
          <stop offset="50%" stopColor="#2a7fa0" />
          <stop offset="100%" stopColor="#1d5c7a" />
        </linearGradient>
      </defs>
      <rect width={800} height={370} fill={`url(#grass-${id})`} />
      {/* grass texture */}
      {Array.from({ length: 90 }, (_, i) => (
        <path key={i} d={`M${rand(i) * 800},${rand(i + 99) * 370} l2,-6 l2,6`} stroke="#3d7a4a" strokeWidth={1.5} fill="none" opacity={0.5} />
      ))}
      {/* river across the lane */}
      <path d="M-40,40 C200,120 520,250 840,330" stroke={`url(#river-${id})`} strokeWidth={74} fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${(t * 30 + i * 220) % 900 - 60},${60 + ((t * 30 + i * 220) % 900) * 0.33} q14,-5 28,0`} stroke="#8fd8f0" strokeWidth={2} fill="none" opacity={0.5} />
      ))}
      {/* the lane: worn stone */}
      <path d="M40,360 L120,360 L780,40 L780,-10 L700,-10 L40,300 Z" fill="#6e6650" opacity={0.95} />
      <path d="M40,330 L760,10" stroke="#857c62" strokeWidth={10} strokeDasharray="22 16" opacity={0.5} />
      {/* jungle: tree clusters with shadows */}
      {[[60, 70], [140, 40], [330, 330], [420, 350], [600, 300], [690, 250], [250, 60], [470, 30]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx={8} cy={14} rx={34} ry={12} fill="rgba(0,0,0,0.35)" />
          <circle cx={-12} cy={0} r={20} fill="#0f2e1b" />
          <circle cx={10} cy={-6} r={24} fill="#14402a" />
          <circle cx={4} cy={-14} r={14} fill="#1d5537" />
        </g>
      ))}
      {/* towers */}
      <Tower x={705} y={118} enemy hp={0.55 + 0.1 * Math.sin(t * 0.3)} t={t} />
      <Tower x={205} y={300} enemy={false} hp={0.85} t={t} />
      {/* minions */}
      {[0, 1, 2, 3].map((k) => {
        const [ax, ay] = wave(k, true);
        const [ex, ey] = wave(k, false);
        return (
          <g key={k}>
            <Minion x={ax} y={ay} ally t={t} seed={k} />
            <Minion x={ex} y={ey} ally={false} t={t} seed={k + 10} />
          </g>
        );
      })}
      {/* heroes: us mid-fight, an ally behind, two enemies diving */}
      <Unit x={360 + Math.sin(t * 0.9) * 14} y={210 + Math.cos(t * 0.7) * 8} body="#2b3170" trim={C.magenta} hp={hpMe} bar="#4cd964" name="kita" me swing={swing} t={t} />
      <Unit x={250} y={262} body="#3a5a8a" trim="#8ad0ff" hp={0.35} bar="#59b3ff" face={1} t={t} />
      <Unit x={470 + Math.sin(t * 1.3) * 10} y={168} body="#6a2a2a" trim="#ff9a5a" hp={0.8} bar="#ff5a5a" face={-1} swing={Math.max(0, Math.sin(t * 6 + 1)) ** 8} t={t} />
      <Unit x={530} y={210 + Math.sin(t * 1.1) * 8} body="#5a2a4a" trim="#ffb84d" hp={0.95} bar="#ff5a5a" face={-1} t={t} />
      {/* our slash */}
      <path d={`M${380 + Math.sin(t * 0.9) * 14},190 q40,-30 70,10`} stroke={C.cyan} strokeWidth={5} fill="none" strokeLinecap="round" opacity={swing} />

      {/* HUD ─ minimap */}
      <g transform="translate(10 10)">
        <rect width={96} height={96} rx={6} fill="rgba(8,10,22,0.82)" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} />
        <path d="M12,84 L12,12 L84,12 M12,84 L84,12 M12,84 L84,84 L84,12" stroke="#7a7360" strokeWidth={4} fill="none" />
        <path d="M6,20 Q48,52 90,76" stroke="#2a7fa0" strokeWidth={5} fill="none" />
        <circle cx={46} cy={50} r={4} fill={C.cyan} stroke="#fff" strokeWidth={1} />
        {[[30, 64], [60, 30], [70, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={i ? '#ff5a5a' : '#59b3ff'} />)}
      </g>
      {/* team score: icons, no numbers */}
      <g transform="translate(400 14)">
        <rect x={-92} y={0} width={184} height={26} rx={6} fill="rgba(8,10,22,0.8)" />
        {[0, 1, 2].map((i) => <circle key={i} cx={-74 + i * 12} cy={13} r={4} fill="#59b3ff" />)}
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={74 - i * 12} cy={13} r={4} fill="#ff5a5a" />)}
        <text y={18} textAnchor="middle" fontFamily="Anton" fontSize={14} fill="#fff">VS</text>
      </g>
      {/* joystick */}
      <g transform="translate(92 286)">
        <circle r={52} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        <circle cx={Math.sin(t * 0.9) * 18} cy={Math.cos(t * 0.7) * 10} r={22} fill="rgba(255,255,255,0.3)" stroke="#fff" strokeWidth={2} />
      </g>
      {/* skills: basic attack, three skills with cooldown sweeps, a spell */}
      <g transform="translate(718 300)">
        <circle r={40} fill="rgba(10,12,28,0.7)" stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
        <path d="M-14,14 L14,-14 M6,-14 L14,-14 L14,-6" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
        {[[-80, 22], [-62, -42], [-6, -76]].map(([x, y], i) => {
          const cd = ((t * 0.4 + i * 0.37) % 1);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={24} fill="rgba(10,12,28,0.75)" stroke="#fff" strokeOpacity={0.55} strokeWidth={2} />
              <path d={['M-9,6 L0,-10 L9,6 Z', 'M-10,0 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0', 'M-10,-8 L10,8 M10,-8 L-10,8'][i]} fill={i === 0 ? C.cyan : 'none'} stroke={C.cyan} strokeWidth={2.5} />
              {cd < 0.45 && <path d={`M0,0 L0,-24 A24,24 0 ${cd < 0.225 ? 1 : 0},1 ${24 * Math.sin((1 - cd / 0.45) * 2 * Math.PI)},${-24 * Math.cos((1 - cd / 0.45) * 2 * Math.PI)} Z`} fill="rgba(0,0,0,0.55)" />}
            </g>
          );
        })}
        <g transform="translate(-130 40)">
          <circle r={17} fill="rgba(10,12,28,0.75)" stroke={C.gold} strokeOpacity={0.7} strokeWidth={2} />
          <path d="M-5,-8 L4,-1 L-2,1 L5,8" stroke={C.gold} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};
