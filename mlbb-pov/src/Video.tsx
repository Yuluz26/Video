import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { TIMELINE } from './timeline';
import type { Scene } from './timeline';
import { SCENES } from './scenes';

// The full film: the eight scenes back to back (each scene's length is its voice-over), one continuous music
// bed under them that dips while someone speaks.

const speaking = (frame: number, fps: number) => {
  const t = frame / fps;
  return TIMELINE.scenes.some((s) => {
    const local = t - s.from / fps;
    return local >= 0 && local < s.seconds && s.lines.some((l) => local > l.start - 0.15 && local < l.end + 0.2);
  });
};

// Music level: under the voice it sits ~18 dB down, between lines it comes up a little.
export const musicVolume = (frame: number, fps: number, offset = 0) => {
  const f = frame + offset;
  let k = 0;
  for (let d = -12; d <= 12; d += 4) k += speaking(f + d, fps) ? 1 : 0;
  const duck = k / 7;
  return 0.2 - 0.09 * duck;
};

export const Full: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('audio/music.wav')} volume={(f) => musicVolume(f, fps)} />
      {TIMELINE.scenes.map((s: Scene, i) => {
        const Comp = SCENES[i];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={`${i + 1} ${s.title}`}>
            <Comp />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// One scene on its own, with the stretch of music that plays under it in the full film.
export const SingleScene: React.FC<{ index: number }> = ({ index }) => {
  const { fps } = useVideoConfig();
  const s = TIMELINE.scenes[index];
  const Comp = SCENES[index];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('audio/music.wav')} startFrom={s.from} volume={(f) => musicVolume(f, fps, s.from) * Math.min(1, f / 20)} />
      <Comp />
    </AbsoluteFill>
  );
};
