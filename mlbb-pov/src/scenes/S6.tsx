import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { clamp, ramp, useSpringAt, useT } from '../anim';
import { HeroIcon, Label, RankBadge, TIERS, TIER_NAME } from '../art/UI';
import { SceneShell, Sfx, Svg } from '../Shell';
import { C, DISPLAY, SANS } from '../theme';
import { cues, scene } from '../timeline';

// 06 · Kitaran Tanpa Penghujung — new account → Warrior → … → Mythic → new account, as a wheel the hero keeps
// riding. The calendar in the middle turns faster and faster: not a day or two, years.

const S = scene('s6');
const q = cues(S);
const CX = 540;
const CY = 760;
const R = 330;
const BULAN = ['JAN', 'FEB', 'MAC', 'APR', 'MEI', 'JUN', 'JUL', 'OGO', 'SEP', 'OKT', 'NOV', 'DIS'];
const START_YEAR = 2021;

// laps around the wheel as a function of scene time: steady while each step is named, then speeding up
const TIMES = [0, q.line(0).start, q.line(1).start, q.inLine(2, 'Mythic.'), q.line(3).start, q.line(4).start, S.seconds - 0.4];
const LAPS = [-0.04, 0, 0.1, 0.875, 1.0, 1.2, 5.0];
const laps = (t: number) => interpolate(t, TIMES, LAPS, { ...clamp, easing: Easing.inOut(Easing.quad) });

const nodePos = (i: number) => {
  const a = -Math.PI / 2 + (i / 8) * Math.PI * 2;
  return [CX + Math.cos(a) * R, CY + Math.sin(a) * R];
};

// when the hero passes each node (for ticks and account sounds), found by sampling
const crossings = (() => {
  const out: { at: number; node: number }[] = [];
  let prev = laps(0) * 8;
  for (let f = 1; f <= S.frames; f++) {
    const cur = laps(f / 60) * 8;
    for (let k = Math.floor(prev) + 1; k <= Math.floor(cur); k++) out.push({ at: f / 60, node: ((k % 8) + 8) % 8 });
    prev = cur;
  }
  return out;
})();

export const S6: React.FC = () => {
  const t = useT();
  const sp = useSpringAt();
  const p = laps(t);
  const lapPos = ((p % 1) + 1) % 1;
  const a = -Math.PI / 2 + lapPos * Math.PI * 2;
  const hx = CX + Math.cos(a) * R;
  const hy = CY + Math.sin(a) * R;
  const account = Math.max(1, Math.floor(p + 0.02) + 1);
  const months = Math.max(0, Math.floor(p * 12));
  const year = START_YEAR + Math.floor(months / 12);
  const flip = (p * 12) % 1; // page turning progress
  const speed = (laps(t + 0.02) - laps(t)) / 0.02;
  const ring = sp(0.1, { damping: 16 });
  const sameTag = ramp(t, q.line(1).start - 0.1, q.line(1).start + 0.2) * (1 - ramp(t, q.line(2).start, q.line(2).start + 0.3));
  const years = ramp(t, q.inLine(5, 'bertahun-tahun.') - 0.2, q.inLine(5, 'bertahun-tahun.') + 0.3);

  return (
    <SceneShell scene={S} n={6}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #1b1f45 0%, ${C.bg0} 62%)` }} />
      <Svg>
        <defs>
          <linearGradient id="s6trail" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={C.magenta} />
            <stop offset="100%" stopColor={C.cyan} />
          </linearGradient>
        </defs>
        {/* the wheel */}
        <g opacity={ring} transform={`translate(${CX} ${CY}) scale(${0.85 + 0.15 * ring}) translate(${-CX} ${-CY})`}>
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={26} />
          {/* trail behind the hero */}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="url(#s6trail)" strokeWidth={8} strokeLinecap="round"
            strokeDasharray={`${Math.min(1, 0.12 + speed * 0.05) * 2 * Math.PI * R * 0.5} ${2 * Math.PI * R}`}
            transform={`rotate(${lapPos * 360 - 90 - Math.min(1, 0.12 + speed * 0.05) * 180} ${CX} ${CY})`} opacity={0.85} />
          {/* rotating ticks give the loop its motion even when the hero is slow */}
          <g transform={`rotate(${t * 12} ${CX} ${CY})`} opacity={0.25}>
            {Array.from({ length: 48 }, (_, i) => {
              const b = (i / 48) * Math.PI * 2;
              return <line key={i} x1={CX + Math.cos(b) * (R + 40)} y1={CY + Math.sin(b) * (R + 40)} x2={CX + Math.cos(b) * (R + 52)} y2={CY + Math.sin(b) * (R + 52)} stroke="#fff" strokeWidth={3} />;
            })}
          </g>
          {TIERS.map((tier, i) => {
            const [x, y] = nodePos(i);
            const d = Math.abs(((lapPos * 8 - i + 12) % 8) - 4); // 4 = hero is here
            const near = Math.max(0, d - 3); // 0..1 as the hero arrives
            const lx = x + (x - CX) * 0.36;
            const ly = y + (y - CY) * 0.36 + 10;
            return (
              <g key={tier}>
                <g transform={`translate(${x} ${y})`}>
                  <RankBadge tier={tier} id={`s6${tier}`} size={0.56 + near * 0.16} glow={near} />
                </g>
                <text x={lx} y={ly} textAnchor="middle" fontFamily={DISPLAY} fontSize={30} fill={near > 0.5 ? C.text : C.dim}>{TIER_NAME[tier]}</text>
              </g>
            );
          })}
          {/* the hero riding the wheel */}
          <g transform={`translate(${hx} ${hy})`}>
            <HeroIcon id="s6hero" size={0.82} ring={C.gold} />
            <g opacity={sameTag} transform="translate(0 -96)">
              <rect x={-110} y={-30} width={220} height={46} rx={23} fill={C.gold} />
              <text y={2} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={24} fill={C.ink}>HERO YANG SAMA</text>
            </g>
          </g>
        </g>

        {/* calendar in the middle, pages turning */}
        <g transform={`translate(${CX} ${CY})`} opacity={ring}>
          <rect x={-150} y={-150} width={300} height={300} rx={18} fill="#efe9df" stroke={C.ink} strokeWidth={6} />
          <rect x={-150} y={-150} width={300} height={82} rx={18} fill={C.magenta} stroke={C.ink} strokeWidth={6} />
          <rect x={-147} y={-90} width={294} height={20} fill={C.magenta} />
          {[-80, 80].map((x) => <rect key={x} x={x - 8} y={-170} width={16} height={44} rx={8} fill="#3a3f63" stroke={C.ink} strokeWidth={4} />)}
          <text y={-92} textAnchor="middle" fontFamily={DISPLAY} fontSize={50} fill="#fff" letterSpacing={4}>{year}</text>
          <text y={60} textAnchor="middle" fontFamily={DISPLAY} fontSize={118} fill={C.ink}>{BULAN[months % 12]}</text>
          {/* the page lifting off */}
          {speed > 0.02 && (
            <g transform={`translate(0 ${-68}) scale(1 ${1 - flip}) translate(0 ${68})`} opacity={1 - flip}>
              <rect x={-147} y={-68} width={294} height={215} fill="#f7f2ea" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
              <text y={60} textAnchor="middle" fontFamily={DISPLAY} fontSize={118} fill={C.ink}>{BULAN[(months + 11) % 12]}</text>
            </g>
          )}
        </g>

        {/* account counter */}
        <g transform="translate(110 1250)" opacity={ring}>
          <Label x={0} y={0} size={26} color={C.dim} spacing={6}>AKAUN</Label>
          <text y={86} fontFamily={DISPLAY} fontSize={92} fill={C.text}>#{account}</text>
        </g>
        {/* "bertahun-tahun" */}
        <g transform="translate(970 1250)" opacity={ring}>
          <Label x={0} y={0} size={26} color={C.dim} spacing={6} anchor="end">TAHUN</Label>
          <text y={86} textAnchor="end" fontFamily={DISPLAY} fontSize={92} fill={years > 0.5 ? C.gold : C.text} transform={`scale(${1 + years * 0.08})`}>{year}</text>
        </g>
      </Svg>
      {crossings.map((c, i) => {
        const fast = (laps(c.at + 0.02) - laps(c.at)) / 0.02 > 0.6;
        if (fast && i % 2) return null;
        return c.node === 0 ? <Sfx key={i} at={c.at} name="account" volume={fast ? 0.18 : 0.35} rate={fast ? 1.3 : 1} /> : <Sfx key={i} at={c.at} name="tick" volume={fast ? 0.25 : 0.4} />;
      })}
      <Sfx at={q.inLine(2, 'Mythic.')} name="rankup" volume={0.35} />
      {[0.5, 1.0, 1.5, 2.0].map((at, i) => <Sfx key={`f${i}`} at={at + 7} name="flip" volume={0.3} />)}
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`g${i}`} at={9.2 + i * 0.38} name="flip" volume={0.22} rate={1.2} />)}
    </SceneShell>
  );
};
