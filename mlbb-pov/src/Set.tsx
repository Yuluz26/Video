import React from 'react';
import { AbsoluteFill } from 'remotion';
import { blink, useT, wobble } from './anim';
import { Gamer } from './art/Gamer';
import type { Expr } from './art/Gamer';
import { DeskFront, Room } from './art/Room';
import { Svg } from './Shell';

// The standard shot of "kita" at his desk. `y` moves him and the desk down (to make room for a screen above).

export type GamerPose = {
  expr?: Expr;
  look?: [number, number];
  lean?: number;
  slump?: number;
  tapping?: boolean;
  headphones?: 'neck' | 'on';
  glow?: string;
  glowAmount?: number;
  phoneDown?: number;
  mouthOpen?: number;
};

export const GamerLayer: React.FC<{ pose: GamerPose; x?: number; y?: number; scale?: number; id?: string; seed?: number }> = ({ pose, x = 160, y = 500, scale = 1.27, id = 'kita', seed = 0 }) => {
  const t = useT();
  const tap = pose.tapping ? Math.max(0, Math.sin(t * 17 + seed)) ** 6 : 0;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <Gamer
          {...pose}
          idPrefix={id}
          blink={blink(t, seed)}
          breathe={Math.sin(t * 1.6)}
          tap={tap}
          lean={(pose.lean ?? 0) + wobble(t, 0.4, seed) * 0.6}
        />
      </g>
    </Svg>
  );
};

export const DeskSet: React.FC<{ pose: GamerPose; dy?: number; lightsDim?: number; children?: React.ReactNode }> = ({ pose, dy = 0, lightsDim = 0, children }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Room t={t} lightsDim={lightsDim} />
      <AbsoluteFill style={{ transform: `translateY(${dy}px)` }}>
        {children}
        <GamerLayer pose={pose} />
        <DeskFront t={t} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
