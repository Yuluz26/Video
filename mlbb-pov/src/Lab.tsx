import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useT, blink } from './anim';
import { Gamer } from './art/Gamer';
import { Room } from './art/Room';
import { Player, CAST, PExpr } from './art/Players';
import { loadFonts } from './theme';

loadFonts();

// Close checks of the art while building: "kita"'s grip up close, and every other player.
export const Lab: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Room t={t} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <rect width={1080} height={1920} fill="rgba(0,0,0,0.5)" />
        <g transform="translate(-450 -150) scale(2.5)">
          <Gamer expr="focus" blink={blink(t)} tap={0.3} />
        </g>
        {(Object.keys(CAST) as (keyof typeof CAST)[]).map((k, i) => (
          <g key={k} transform={`translate(${(i % 3) * 360 + 10} ${1060 + Math.floor(i / 3) * 430}) scale(0.88)`}>
            <Player look={CAST[k]} id={k} expr={(['amazed', 'confused', 'frustrated', 'raging', 'sweat'] as PExpr[])[i]} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
