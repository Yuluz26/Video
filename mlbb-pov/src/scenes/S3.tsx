import React from 'react';
import { interpolate } from 'remotion';
import { clamp, easeInOut, ramp, useSpringAt, useT } from '../anim';
import { HeroIcon, Label, Meter, OtherHero, Panel, PhoneFrame, RankBadge, ResultBanner, TIERS, TIER_NAME } from '../art/UI';
import { DeskSet } from '../Set';
import { Camera, SceneShell, Sfx, Svg } from '../Shell';
import { C, DISPLAY } from '../theme';
import { cues, scene } from '../timeline';

// 03 · Cara Baru Kita Santai — new account, the same hero every time, from the bottom ranks to Mythic in a
// handful of matches; at Mythic, log out and start again.

const S = scene('s3');
const q = cues(S);
const NAME = 'santai.je';

export const S3: React.FC = () => {
  const t = useT();
  const sp = useSpringAt();
  const tAcc = q.inLine(1, 'account');
  const tHero = q.inLine(1, 'satu');
  const tSama = q.inLine(1, 'sama,');
  const tBantai = q.inLine(1, 'bantai');
  const tMythic = q.line(1).end - 0.5;
  const tMatch = q.line(2).start;
  const tLagi = q.inLine(3, 'buat');

  // which screen is up
  const scr = (a: number, b: number) => ramp(t, a - 0.2, a) * (1 - ramp(t, b - 0.2, b));
  const sMenu = scr(0, tAcc);
  const sCreate = scr(tAcc, tHero);
  const sHero = scr(tHero, tBantai);
  const sLadder = scr(tBantai, tMatch);
  const sProfile = scr(tMatch, tLagi);
  const sNew = ramp(t, tLagi - 0.2, tLagi);

  const typed = NAME.slice(0, Math.floor(interpolate(t, [tAcc + 0.25, tAcc + 1.0], [0, NAME.length], clamp)));
  // the ladder: Warrior → Mythic, one step per beat between "bantai" and "Mythic"
  const ladder = TIERS.slice(1);
  const climb = interpolate(t, [tBantai, tMythic], [0, ladder.length - 1], { ...clamp, easing: easeInOut });
  const stepNow = Math.floor(climb);
  const wins = [0, 1, 2, 3, 4].map((i) => tBantai + 0.05 + i * ((tMythic - tBantai) / 5));

  return (
    <SceneShell scene={S} n={3}>
      <Camera zoom={interpolate(t, [0, S.seconds], [1.02, 1.08], clamp)}>
        <DeskSet dy={150} pose={{ expr: t < 1.2 ? 'bored' : 'smirk', tapping: t > 1.6, look: t < 1.2 ? [0.6, 0.3] : [0, 0.6], lean: -1, glow: t > tBantai && t < tMatch ? C.gold : C.cyan }} />
        <Svg>
          <g transform="translate(92 214) scale(1.12)">
            <PhoneFrame id="s3" glow={t > tBantai && t < tMatch ? C.gold : C.cyan}>
              {/* menu: the account page, "Buat akaun baru" pulsing */}
              <g opacity={sMenu}>
                <Label x={40} y={60} size={26} color={C.dim} spacing={4}>TETAPAN · AKAUN</Label>
                <Panel x={40} y={90} w={720} h={90} accent={C.faint}>
                  <Label x={30} y={56} size={30} color={C.text} weight={800}>Log keluar</Label>
                </Panel>
                <Panel x={40} y={200} w={720} h={90} accent={C.cyan} fill={`rgba(67,224,255,${0.08 + 0.08 * (Math.sin(t * 6) + 1) * ramp(t, 1.2, 1.6)})`}>
                  <Label x={30} y={56} size={30} color={C.cyan} weight={800}>+ Buat akaun baru</Label>
                </Panel>
              </g>
              {/* create: a name typed in, level 1 */}
              <g opacity={sCreate}>
                <Label x={400} y={70} anchor="middle" size={26} color={C.dim} spacing={4}>AKAUN BARU</Label>
                <rect x={150} y={110} width={500} height={80} rx={10} fill="rgba(255,255,255,0.06)" stroke={C.cyan} strokeWidth={3} />
                <Label x={180} y={163} size={38} color={C.text} weight={800}>{typed}{Math.floor(t * 3) % 2 ? '|' : ''}</Label>
                <g transform="translate(400 270)"><RankBadge tier="new" id="s3new" size={0.55} /></g>
                <Label x={470} y={282} size={28} color={C.dim} weight={800}>Lv 1</Label>
              </g>
              {/* hero select: one hero, locked in */}
              <g opacity={sHero}>
                <Label x={400} y={52} anchor="middle" size={24} color={C.dim} spacing={4}>PILIH HERO</Label>
                {Array.from({ length: 12 }, (_, i) => {
                  const x = 105 + (i % 6) * 118;
                  const y = 140 + Math.floor(i / 6) * 130;
                  const mine = i === 3;
                  const k = mine ? sp(tSama - 0.15, { damping: 9 }) : 0;
                  return (
                    <g key={i} transform={`translate(${x} ${y}) scale(${1 + k * 0.25})`}>
                      {mine ? <HeroIcon id="s3me" size={0.85} locked={ramp(t, tSama - 0.1, tSama + 0.2)} ring={k > 0.1 ? C.gold : C.cyan} /> : <OtherHero id={`s3o${i}`} hue={['#ff8a6a', '#8aa0ff', '#6ae0a0', '#ffb84d', '#c08aff', '#ff6a9e'][i % 6]} shape={i} size={0.8} dim={ramp(t, tSama - 0.1, tSama + 0.2)} />}
                    </g>
                  );
                })}
                <g opacity={ramp(t, tSama, tSama + 0.2)}>
                  <rect x={250} y={318} width={300} height={42} rx={6} fill={C.gold} />
                  <Label x={400} y={347} anchor="middle" size={24} color={C.ink} weight={800} spacing={3}>DIKUNCI</Label>
                </g>
              </g>
              {/* the ladder */}
              <g opacity={sLadder}>
                <Label x={400} y={50} anchor="middle" size={24} color={C.dim} spacing={4}>RANK</Label>
                <path d="M70,190 L730,190" stroke="rgba(255,255,255,0.12)" strokeWidth={6} />
                <path d={`M70,190 L${70 + (climb / (ladder.length - 1)) * 660},190`} stroke={C.gold} strokeWidth={6} />
                {ladder.map((tier, i) => {
                  const on = i <= stepNow;
                  const now = i === stepNow;
                  return (
                    <g key={tier} transform={`translate(${70 + i * 110} 190)`} opacity={on ? 1 : 0.3}>
                      <RankBadge tier={tier} id={`s3l${tier}`} size={now ? 0.56 : 0.36} glow={now ? 1 : 0} />
                      <Label x={0} y={100} anchor="middle" size={20} color={now ? C.text : C.dim} font={DISPLAY}>{TIER_NAME[tier]}</Label>
                    </g>
                  );
                })}
                {wins.map((at, i) => (
                  <g key={i} transform="translate(400 300) scale(0.5)" opacity={ramp(t, at, at + 0.08) * (1 - ramp(t, at + 0.45, at + 0.6))}>
                    <ResultBanner win k={ramp(t, at, at + 0.3)} />
                  </g>
                ))}
              </g>
              {/* profile: few matches, high win rate, no figures */}
              <g opacity={sProfile}>
                <g transform="translate(110 140)"><HeroIcon id="s3p" size={1.0} /></g>
                <Label x={110} y={262} anchor="middle" size={26} color={C.text} weight={800}>{NAME}</Label>
                <g transform="translate(110 320)"><RankBadge tier="mythic" id="s3pm" size={0.3} /></g>
                <Meter x={230} y={110} w={500} k={ramp(t, q.inLine(2, 'Match'), q.inLine(2, 'Match') + 0.5) * 0.14} color={C.cyan} label="Jumlah match" word="sikit" />
                <Meter x={230} y={220} w={500} k={ramp(t, q.inLine(2, 'tinggi.') - 0.2, q.inLine(2, 'tinggi.') + 0.5) * 0.92} color={C.gold} label="Win rate" word="tinggi" />
              </g>
              {/* and again */}
              <g opacity={sNew}>
                <rect width={800} height={370} fill={C.bg1} />
                <g transform={`translate(400 160) scale(${0.6 + 0.4 * sp(tLagi, { damping: 10 })})`}><RankBadge tier="new" id="s3again" size={1} glow={0.6} /></g>
                <Label x={400} y={290} anchor="middle" size={34} color={C.text} weight={800}>{NAME}2</Label>
                <Label x={400} y={330} anchor="middle" size={22} color={C.dim} spacing={4}>AKAUN BARU · LV 1</Label>
              </g>
            </PhoneFrame>
          </g>
        </Svg>
      </Camera>
      {[1.7, 2.0, 2.5, 3.1].map((at, i) => <Sfx key={i} at={at} name="tap" volume={0.3} />)}
      <Sfx at={tAcc - 0.2} name="account" volume={0.4} />
      {[...NAME].map((_, i) => <Sfx key={`k${i}`} at={tAcc + 0.25 + (i * 0.75) / NAME.length} name="tap" volume={0.18} rate={1.3} />)}
      <Sfx at={tSama - 0.15} name="lock" volume={0.4} />
      {wins.map((at, i) => <Sfx key={`w${i}`} at={at} name="victory" volume={0.18} rate={1 + i * 0.03} />)}
      <Sfx at={tMythic} name="rankup" volume={0.4} />
      <Sfx at={tMatch} name="whoosh" volume={0.25} />
      <Sfx at={tLagi - 0.2} name="account" volume={0.45} />
    </SceneShell>
  );
};
