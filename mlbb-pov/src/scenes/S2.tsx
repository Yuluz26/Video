import React from 'react';
import { interpolate } from 'remotion';
import { clamp, easeInOut, ramp, useT } from '../anim';
import { InGame } from '../art/Battle';
import { HeroIcon, Label, OtherHero, PhoneFrame, RankBadge, ResultBanner, Tier } from '../art/UI';
import { DeskSet } from '../Set';
import { Camera, SceneShell, Sfx, Svg } from '../Shell';
import { C, DISPLAY } from '../theme';
import { cues, scene } from '../timeline';

// 02 · Matchmaking — the longer he plays, the clearer it gets: matches lost to chaos, then the queue itself
// pairing a veteran with players nowhere near his level. At "bosan" the phone goes down.

const S = scene('s2');
const q = cues(S);

const CHAT = [
  { who: 'Team', text: 'sapa jungle ni??' },
  { who: 'Team', text: 'afk jap bang' },
  { who: 'Team', text: 'jangan report aku' },
  { who: 'Team', text: 'ff je la' },
];
const OUR_TEAM: Tier[] = ['mythic', 'warrior', 'elite', 'warrior', 'master'];
const THEIR_TEAM: Tier[] = ['mythic', 'legend', 'mythic', 'mythic', 'legend'];

export const S2: React.FC = () => {
  const t = useT();
  const tSakit = q.word('menyakitkan');
  const tMM = q.word('matchmaking');
  const tYears = q.word('bertahun-tahun');
  const tSkill = q.word('skill,');
  const tPadan = q.word('dipadankan');
  const tSepadan = q.word('tak');
  const tBosan = q.word('bosan.');
  const tSampai = q.word('Sampai');

  const phaseB = ramp(t, tYears - 0.35, tYears);
  const defeats = [tSakit - 0.2, tMM + 0.1];
  const glitch = t > tSepadan && t < tSepadan + 0.35 ? Math.sin(t * 90) : 0;
  const down = ramp(t, tSampai, tBosan + 0.2, easeInOut);
  const screenOff = ramp(t, tBosan - 0.1, tBosan + 0.6);
  const annoyed = t > tSakit - 0.3;
  const zoom = interpolate(t, [0, tSampai, tBosan + 0.4, S.seconds], [1, 1.02, 1.22, 1.24], { ...clamp, easing: easeInOut });

  return (
    <SceneShell scene={S} n={2}>
      <Camera zoom={zoom} y={down > 0 ? 880 : 960} x={540}>
        <DeskSet
          dy={150}
          lightsDim={down * 0.4}
          pose={{
            expr: t > tSampai ? (t > tBosan ? 'bored' : 'tired') : annoyed ? 'annoyed' : 'focus',
            tapping: t < tSampai,
            look: t > tSampai ? [-0.4, 0.8] : [0, 0.6],
            slump: down * 0.6,
            phoneDown: down,
            glowAmount: 1 - screenOff * 0.8,
            glow: t > tSakit - 0.2 && t < tYears ? C.lose : C.cyan,
            mouthOpen: t > tBosan && t < tBosan + 0.8 ? Math.sin(((t - tBosan) / 0.8) * Math.PI) : 0,
          }}
        />
        <Svg>
          <g transform={`translate(92 ${214 - down * 40}) scale(1.12) translate(${glitch * 8} 0)`} opacity={1 - screenOff * 0.85}>
            <PhoneFrame id="s2" glow={t < tYears && t > tSakit - 0.2 ? C.lose : C.cyan}>
              {/* A: a match falling apart */}
              <g opacity={1 - phaseB}>
                <InGame t={t} id="s2" hpMe={interpolate(t, [0.5, tSakit, tMM + 0.2], [0.8, 0.35, 0.05], clamp)} />
                {/* team chat, scrolling under the minimap */}
                {CHAT.map((c, i) => {
                  const at = 1.0 + i * 1.25;
                  const k = ramp(t, at, at + 0.2);
                  const gone = ramp(t, at + 3.4, at + 3.8);
                  return (
                    <g key={i} transform={`translate(${10 - (1 - k) * 30} ${126 + i * 30})`} opacity={k * (1 - gone)}>
                      <rect width={250} height={24} rx={4} fill="rgba(8,10,22,0.78)" />
                      <Label x={8} y={17} size={14} color={C.magenta} weight={800}>{c.who}:</Label>
                      <Label x={58} y={17} size={15} color={C.text} weight={700}>{c.text}</Label>
                    </g>
                  );
                })}
                {defeats.map((at, i) => (
                  <g key={i} transform="translate(400 185)" opacity={ramp(t, at, at + 0.15) * (1 - ramp(t, at + 1.0, at + 1.3))}>
                    <rect x={-400} y={-185} width={800} height={370} fill="rgba(40,0,10,0.55)" />
                    <ResultBanner win={false} k={ramp(t, at, at + 0.45)} />
                  </g>
                ))}
              </g>
              {/* B: the lobby. Our side: a Mythic veteran and four players far below him */}
              <g opacity={phaseB}>
                <rect width={800} height={370} fill={C.bg1} />
                <Label x={400} y={42} anchor="middle" size={24} color={C.dim} spacing={4}>PERLAWANAN DITEMUI</Label>
                {[OUR_TEAM, THEIR_TEAM].map((team, side) => team.map((tier, i) => {
                  const show = side === 0 && i === 0 ? ramp(t, tYears, tYears + 0.3) : ramp(t, tPadan + i * 0.12 + side * 0.4, tPadan + 0.25 + i * 0.12 + side * 0.4);
                  const x = side === 0 ? 30 + i * 68 : 430 + i * 68;
                  const mis = side === 0 && i > 0;
                  return (
                    <g key={`${side}-${i}`} transform={`translate(${x} 70)`} opacity={show}>
                      <rect width={60} height={190} rx={8} fill={side === 0 ? 'rgba(67,224,255,0.08)' : 'rgba(255,84,104,0.08)'} stroke={side === 0 ? C.cyan : C.lose} strokeOpacity={0.5} strokeWidth={2} />
                      <g transform="translate(30 50)">{side === 0 && i === 0 ? <HeroIcon id="s2me" size={0.36} /> : <OtherHero id={`s2o${side}${i}`} hue={side ? '#ff8a6a' : '#8aa0ff'} shape={i} size={0.34} />}</g>
                      <g transform="translate(30 130)"><RankBadge tier={tier} id={`s2b${side}${i}`} size={0.3} /></g>
                      {mis && t > tSepadan && <rect width={60} height={190} rx={8} fill="none" stroke={C.lose} strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(t * 12)} />}
                    </g>
                  );
                }))}
                <text x={400} y={180} textAnchor="middle" fontFamily={DISPLAY} fontSize={44} fill={C.text} opacity={0.8}>VS</text>
                <g opacity={ramp(t, tSkill, tSkill + 0.3)}>
                  <Label x={60} y={300} size={20} color={C.cyan} weight={800}>KITA · BERTAHUN MAIN</Label>
                </g>
                <g opacity={ramp(t, tSepadan, tSepadan + 0.2)}>
                  <rect x={210} y={318} width={380} height={40} rx={6} fill="rgba(255,84,104,0.15)" stroke={C.lose} strokeWidth={2} />
                  <Label x={400} y={346} anchor="middle" size={22} color={C.lose} weight={800} spacing={2}>TAK SEPADAN</Label>
                </g>
              </g>
              {/* off */}
              <rect width={800} height={370} fill="#000" opacity={screenOff * 0.9} />
            </PhoneFrame>
          </g>
        </Svg>
      </Camera>
      {[0.7, 1.1, 1.6, 2.2, 2.9, 3.3, 4.8, 5.3, 6.2].map((at, i) => <Sfx key={i} at={at} name="tap" volume={0.3} />)}
      {CHAT.map((_, i) => <Sfx key={`c${i}`} at={1.0 + i * 1.25} name="pop" volume={0.35} />)}
      {defeats.map((at, i) => <Sfx key={`d${i}`} at={at} name="defeat" volume={0.32} />)}
      <Sfx at={tYears - 0.35} name="whoosh" volume={0.25} />
      <Sfx at={tPadan} name="ping" volume={0.3} />
      <Sfx at={tSepadan} name="glitch" volume={0.35} />
      <Sfx at={tBosan - 0.1} name="muffle" volume={0.5} />
    </SceneShell>
  );
};
