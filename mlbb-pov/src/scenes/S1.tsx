import React from 'react';
import { interpolate } from 'remotion';
import { clamp, easeInOut, mix, ramp, useSpringAt, useT, wobble } from '../anim';
import { HeroIcon, Label, Masked, Panel, RankBadge, Tier } from '../art/UI';
import { DeskSet } from '../Set';
import { Camera, SceneShell, Sfx, Svg } from '../Shell';
import { C, DISPLAY } from '../theme';
import { cues, scene } from '../timeline';

// 01 · Dulu Kita Serius — the old routine: chasing rank, guarding win rate and match count, records that
// have to look good. The three records float up around him on the words that name them, then line up neatly.

const S = scene('s1');
const q = cues(S);

export const S1: React.FC = () => {
  const t = useT();
  const sp = useSpringAt();
  const tRank = q.word('rank,');
  const tWin = q.word('win');
  const tMatch = q.word('match.');
  const tRekod = q.word('rekod');
  const tCantik = q.word('cantik.');

  // cards: free-floating, then they settle into a tidy column on "rekod … cantik"
  const tidy = ramp(t, tRekod - 0.2, tRekod + 0.7, easeInOut);
  const card = (at: number, from: [number, number, number], to: [number, number, number], seed: number) => {
    const k = sp(at, { damping: 13 });
    const bob = wobble(t, 0.6, seed) * 8 * (1 - tidy);
    return {
      k,
      x: mix(from[0], to[0], tidy),
      y: mix(from[1], to[1], tidy) + bob + (1 - k) * 60,
      r: mix(from[2], to[2], tidy),
    };
  };
  const rank = card(tRank, [690, 360, 5], [664, 300, 0], 1);
  const win = card(tWin, [40, 660, -6], [664, 520, 0], 2);
  const match = card(tMatch, [680, 820, 4], [664, 740, 0], 3);

  // rank card climbs Epic → Legend → Mythic
  const climb: Tier[] = ['epic', 'legend', 'mythic'];
  const step = Math.min(2, Math.floor(Math.max(0, t - tRank - 0.3) / 0.55));
  const ring = interpolate(t, [tWin + 0.2, tWin + 1.6], [0, 0.82], { ...clamp, easing: easeInOut });
  const zoom = interpolate(t, [0, S.seconds], [1.0, 1.1], { ...clamp, easing: easeInOut });
  const shine = ramp(t, tCantik - 0.1, tCantik + 0.5);

  return (
    <SceneShell scene={S} n={1}>
      <Camera zoom={zoom} y={900}>
        <DeskSet pose={{ expr: 'focus', tapping: true, look: [0, 0.6], lean: 1.5 }} dy={tidy * 40}>
          {null}
        </DeskSet>
        <Svg>
          {/* RANK */}
          <g transform={`translate(${rank.x} ${rank.y}) rotate(${rank.r})`} opacity={Math.min(1, rank.k * 1.5)}>
            <Panel x={0} y={0} w={380} h={200} accent={C.magenta}>
              <Label x={24} y={44} size={22} color={C.dim} spacing={3}>RANK</Label>
              {climb.map((tier, i) => (
                <g key={tier} transform={`translate(${70 + i * 122} 124)`} opacity={i <= step ? 1 : 0.25}>
                  <RankBadge tier={tier} id={`s1-${tier}`} size={i === step ? 0.5 : 0.36} glow={i === step ? 0.8 : 0} />
                </g>
              ))}
              <path d="M118,124 L130,124 M240,124 L252,124" stroke={C.faint} strokeWidth={4} strokeLinecap="round" />
            </Panel>
          </g>
          {/* WIN RATE: a ring, its value kept off the screen */}
          <g transform={`translate(${win.x} ${win.y}) rotate(${win.r})`} opacity={Math.min(1, win.k * 1.5)}>
            <Panel x={0} y={0} w={380} h={200} accent={C.gold}>
              <Label x={24} y={44} size={22} color={C.dim} spacing={3}>WIN RATE</Label>
              <g transform="translate(300 112)">
                <circle r={58} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={14} />
                <circle r={58} fill="none" stroke={C.gold} strokeWidth={14} strokeDasharray={`${ring * 364} 400`} transform="rotate(-90)" strokeLinecap="round" />
              </g>
              <Masked x={300} y={126} size={36} anchor="middle" color={C.text} suffix="%" />
              <Label x={24} y={110} size={26} color={C.text} weight={800}>Jaga</Label>
              <Label x={24} y={146} size={26} color={C.text} weight={800}>elok-elok</Label>
            </Panel>
          </g>
          {/* MATCH HISTORY */}
          <g transform={`translate(${match.x} ${match.y}) rotate(${match.r})`} opacity={Math.min(1, match.k * 1.5)}>
            <Panel x={0} y={0} w={380} h={200} accent={C.cyan}>
              <Label x={24} y={44} size={22} color={C.dim} spacing={3}>REKOD MATCH</Label>
              {[1, 1, 0, 1, 1].map((w, i) => {
                const k = ramp(t, tMatch + 0.1 + i * 0.12, tMatch + 0.4 + i * 0.12);
                return (
                  <g key={i} transform={`translate(${24 + i * 70} 70)`} opacity={k}>
                    <rect width={58} height={100} rx={8} fill={w ? 'rgba(83,240,178,0.12)' : 'rgba(255,84,104,0.12)'} stroke={w ? C.win : C.lose} strokeWidth={2.5} />
                    <g transform="translate(29 40)"><HeroIcon id={`s1h${i}`} size={0.3} /></g>
                    <text x={29} y={86} textAnchor="middle" fontFamily={DISPLAY} fontSize={22} fill={w ? C.win : C.lose}>{w ? 'W' : 'L'}</text>
                  </g>
                );
              })}
            </Panel>
          </g>
          {/* "cantik": a quiet check and a sweep of light across the tidy column */}
          <g opacity={shine * (1 - ramp(t, S.seconds - 0.6, S.seconds))}>
            <rect x={664 + shine * 400 - 60} y={300} width={40} height={640} fill="#fff" opacity={0.12 * Math.sin(shine * Math.PI)} transform="skewX(-12)" />
            <g transform={`translate(640 290) scale(${0.6 + 0.4 * sp(tCantik, { damping: 10 })})`}>
              <circle r={30} fill={C.gold} />
              <path d="M-13,1 L-3,11 L14,-9" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </Svg>
      </Camera>
      {[0.65, 1.0, 1.3, 2.1, 2.4, 7.0, 7.35, 9.0].map((at, i) => <Sfx key={i} at={at} name="tap" volume={0.35} />)}
      <Sfx at={tRank} name="ping" volume={0.35} />
      <Sfx at={tRank + 0.85} name="rankup" volume={0.3} />
      <Sfx at={tWin} name="ping" volume={0.3} rate={1.12} />
      <Sfx at={tMatch} name="ping" volume={0.3} rate={0.9} />
      <Sfx at={tRekod - 0.2} name="whoosh" volume={0.25} />
      <Sfx at={tCantik} name="lock" volume={0.3} />
    </SceneShell>
  );
};
