import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useT, blink } from './anim';
import { Gamer } from './art/Gamer';
import { Room, DeskFront } from './art/Room';
import { RankBadge, TIERS, TIER_NAME, HeroIcon, ResultBanner, PhoneFrame, Panel, Meter, Bubble, Label } from './art/UI';
import { Player, CAST, PExpr } from './art/Players';
import { C, loadFonts, DISPLAY } from './theme';

loadFonts();

// A contact sheet of the art, for checking drawings while building.
export const Lab: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Room t={t} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <g transform="translate(160 500) scale(1.27)">
          <Gamer expr="focus" blink={blink(t)} />
        </g>
      </svg>
      <DeskFront t={t} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <rect width={1080} height={1920} fill="rgba(0,0,0,0.75)" />
        {TIERS.map((tier, i) => (
          <g key={tier} transform={`translate(${80 + (i % 4) * 260} ${130 + Math.floor(i / 4) * 230})`}>
            <RankBadge tier={tier} id={tier} size={0.9} />
            <Label x={0} y={110} anchor="middle" size={26} font={DISPLAY} color={C.text}>{TIER_NAME[tier]}</Label>
          </g>
        ))}
        <g transform="translate(140 640)"><HeroIcon id="h" size={1.2} locked={1} /></g>
        <g transform="translate(640 640)"><ResultBanner win k={1} scale={0.7} /></g>
        <g transform="translate(640 740)"><ResultBanner win={false} k={1} scale={0.7} /></g>
        <g transform="translate(140 820) scale(0.95)">
          <PhoneFrame id="p">
            <Panel x={30} y={30} w={360} h={300}>
              <Meter x={24} y={70} w={300} k={0.2} color={C.cyan} label="Jumlah match" word="sikit" />
              <Meter x={24} y={160} w={300} k={0.9} color={C.gold} label="Win rate" word="tinggi" />
            </Panel>
            <Bubble x={430} y={60} w={330} h={110} k={1} tail="left"><Label x={24} y={66} size={30} color={C.ink} weight={800}>afk jap bang</Label></Bubble>
          </PhoneFrame>
        </g>
        {(Object.keys(CAST) as (keyof typeof CAST)[]).map((k, i) => (
          <g key={k} transform={`translate(${20 + i * 210} 1330) scale(0.5)`}>
            <Player look={CAST[k]} id={k} expr={(['amazed', 'confused', 'frustrated', 'raging', 'sweat'] as PExpr[])[i]} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
