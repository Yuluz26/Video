import React from 'react';
import { Composition } from 'remotion';
import { Lab } from './Lab';
import { Full, SingleScene } from './Video';
import { TIMELINE } from './timeline';
import { loadFonts } from './theme';

loadFonts();

const size = { fps: TIMELINE.fps, width: 1080, height: 1920 };

export const Root: React.FC = () => (
  <>
    <Composition id="MLBB-POV" component={Full} durationInFrames={TIMELINE.frames} {...size} />
    {TIMELINE.scenes.map((s, i) => (
      <Composition key={s.id} id={`MLBB-S${i + 1}`} component={SingleScene} defaultProps={{ index: i }} durationInFrames={s.frames} {...size} />
    ))}
    <Composition id="MLBB-Lab" component={Lab} durationInFrames={120} {...size} />
  </>
);
