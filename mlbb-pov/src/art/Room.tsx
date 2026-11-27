import React from 'react';
import { C } from '../theme';

// The bedroom-desk set, 1080×1920: night window, LED strip, shelf and poster behind; the desk in front is a
// separate layer (DeskFront) so the character sits between them.

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Skyline: React.FC<{ x: number; y: number; w: number; h: number; t: number }> = ({ x, y, w, h, t }) => {
  const buildings = Array.from({ length: 11 }, (_, i) => {
    const bw = 26 + rand(i) * 36;
    const bh = h * (0.25 + rand(i + 40) * 0.55);
    return { bw, bh };
  });
  let cx = x - 10;
  return (
    <g>
      {buildings.map((b, i) => {
        const bx = cx;
        cx += b.bw + 4;
        const windows = [];
        for (let r = 0; r < Math.floor(b.bh / 18); r++) {
          for (let c = 0; c < Math.floor(b.bw / 12); c++) {
            const k = i * 97 + r * 13 + c;
            if (rand(k) > 0.62) {
              // a few windows switch on and off over time
              const on = rand(k + 5) > 0.15 || Math.sin(t * 0.7 + k) > 0;
              windows.push(<rect key={`${r}-${c}`} x={bx + 5 + c * 12} y={y + h - b.bh + 8 + r * 18} width={5} height={8} fill={rand(k + 9) > 0.7 ? C.cyan : '#ffcf7a'} opacity={on ? 0.75 : 0.15} />);
            }
          }
        }
        return (
          <g key={i}>
            <rect x={bx} y={y + h - b.bh} width={b.bw} height={b.bh} fill={i % 3 === 0 ? '#0d1022' : '#0a0c1b'} />
            {windows}
          </g>
        );
      })}
    </g>
  );
};

export const Room: React.FC<{ t: number; ledShift?: number; lightsDim?: number }> = ({ t, ledShift = 0, lightsDim = 0 }) => {
  const led = (Math.sin(t * 0.4 + ledShift) + 1) / 2;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0c1c" />
          <stop offset="55%" stopColor={C.bg1} />
          <stop offset="100%" stopColor="#090a16" />
        </linearGradient>
        <linearGradient id="led" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.magenta} />
          <stop offset={`${30 + led * 40}%`} stopColor="#9b6bff" />
          <stop offset="100%" stopColor={C.cyan} />
        </linearGradient>
        <linearGradient id="ledWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.magenta} stopOpacity={0.22} />
          <stop offset="100%" stopColor={C.magenta} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090c26" />
          <stop offset="100%" stopColor="#23173f" />
        </linearGradient>
        <radialGradient id="roomLight" cx="70%" cy="40%" r="70%">
          <stop offset="0%" stopColor={C.magenta} stopOpacity={0.1} />
          <stop offset="100%" stopColor={C.magenta} stopOpacity={0} />
        </radialGradient>
        <filter id="soft" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#wall)" />
      {/* wall panels */}
      {[180, 540, 900].map((x) => (
        <line key={x} x1={x} y1={240} x2={x} y2={1400} stroke="rgba(255,255,255,0.025)" strokeWidth={3} />
      ))}

      {/* window, blinds half up */}
      <g>
        <rect x={70} y={330} width={380} height={520} rx={8} fill="#141832" stroke="#05060c" strokeWidth={6} />
        <rect x={88} y={348} width={344} height={484} fill="url(#sky)" />
        <circle cx={360} cy={420} r={22} fill="#e9e4ff" opacity={0.18} />
        <Skyline x={88} y={560} w={344} h={272} t={t} />
        <line x1={260} y1={348} x2={260} y2={832} stroke="#141832" strokeWidth={10} />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={88} y={348 + i * 18} width={344} height={11} fill="#1d2142" opacity={0.95} />
        ))}
        <rect x={60} y={842} width={400} height={18} rx={4} fill="#1a1e3a" />
      </g>

      {/* LED strip and its wash on the wall */}
      <rect x={0} y={252} width={1080} height={300} fill="url(#ledWash)" opacity={1 - lightsDim} />
      <rect x={0} y={244} width={1080} height={10} fill="url(#led)" filter="url(#soft)" opacity={0.9 * (1 - lightsDim)} />
      <rect x={0} y={246} width={1080} height={4} fill="url(#led)" opacity={1 - lightsDim * 0.8} />

      {/* poster: abstract, no logos */}
      <g>
        <rect x={640} y={318} width={300} height={200} rx={6} fill="#121530" stroke="#05060c" strokeWidth={6} />
        <path d="M660,500 L760,360 L820,440 L860,390 L920,500 Z" fill="#2a2f5c" />
        <circle cx={880} cy={370} r={22} fill={C.gold} opacity={0.65} />
        <path d="M660,500 L740,430 L800,500 Z" fill={C.magenta} opacity={0.5} />
      </g>

      {/* shelf: books, a plant, a small figure */}
      <g>
        <rect x={620} y={690} width={360} height={14} rx={4} fill="#20244a" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={640 + i * 22} y={600 - (i % 2) * 14} width={18} height={90 + (i % 2) * 14} rx={3} fill={['#2c335f', '#3a2752', '#1f3c4f', '#433a2b', '#2a2c48'][i]} />
        ))}
        <rect x={790} y={640} width={46} height={50} rx={8} fill="#2b2f4f" />
        {[-30, -8, 14, 34].map((a, i) => (
          <path key={i} d={`M813,640 Q${813 + a * 1.4},${590 - i * 6} ${813 + a * 2},${560 + i * 8}`} stroke="#2f7a5e" strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
        <g transform="translate(900 610)">
          <rect x={-18} y={20} width={36} height={60} rx={10} fill="#323866" />
          <circle cx={0} cy={6} r={20} fill="#3f467a" />
          <rect x={-14} y={0} width={28} height={8} rx={3} fill={C.cyan} opacity={0.8} />
        </g>
      </g>

      <rect width={1080} height={1920} fill="url(#roomLight)" />
    </svg>
  );
};

// The desk edge in front of him, with a mug of kopi, an unbranded can and a cable.
export const DeskFront: React.FC<{ t: number; y?: number }> = ({ t, y = 1400 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#262b4c" />
        <stop offset="100%" stopColor="#171a31" />
      </linearGradient>
      <linearGradient id="deskFace" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0f1123" />
        <stop offset="100%" stopColor="#06070f" />
      </linearGradient>
    </defs>
    {/* mug: steam drifts */}
    <g transform={`translate(150 ${y - 118})`}>
      {[0, 1].map((i) => (
        <path key={i} d={`M${20 + i * 22},-6 C${10 + i * 22 + Math.sin(t * 1.5 + i) * 8},-36 ${34 + i * 22},-50 ${22 + i * 22 + Math.sin(t * 1.2 + i * 2) * 10},-86`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.08} strokeLinecap="round" />
      ))}
      <rect x={0} y={0} width={86} height={104} rx={12} fill="#e8e2d8" stroke={C.ink} strokeWidth={5} />
      <path d="M86,24 C120,24 120,74 86,74" stroke={C.ink} strokeWidth={14} fill="none" />
      <path d="M86,24 C114,24 114,74 86,74" stroke="#e8e2d8" strokeWidth={7} fill="none" />
      <rect x={0} y={34} width={86} height={22} fill="#7a4a2e" opacity={0.85} />
      <text x={43} y={51} textAnchor="middle" fontFamily="Plus Jakarta Sans" fontWeight={800} fontSize={15} fill="#f5e9da" letterSpacing={2}>KOPI</text>
    </g>
    {/* can */}
    <g transform={`translate(860 ${y - 150})`}>
      <rect x={0} y={0} width={70} height={140} rx={12} fill="#1c2340" stroke={C.ink} strokeWidth={5} />
      <rect x={0} y={44} width={70} height={30} fill={C.cyan} opacity={0.75} />
      <path d="M8,4 L62,4" stroke="#8890b8" strokeWidth={5} strokeLinecap="round" />
    </g>
    <rect x={-20} y={y} width={1120} height={46} rx={10} fill="url(#deskTop)" />
    <rect x={-20} y={y} width={1120} height={4} fill={C.magenta} opacity={0.35} />
    <rect x={-20} y={y + 46} width={1120} height={1920 - y} fill="url(#deskFace)" />
  </svg>
);
