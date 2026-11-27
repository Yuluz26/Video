import React from 'react';
import { interpolate } from 'remotion';
import { clamp, easeInOut, ramp, useSpringAt, useT, wobble } from '../anim';
import { Bubble, Label, ResultBanner } from '../art/UI';
import { DeskSet } from '../Set';
import { Camera, SceneShell, Sfx, Svg } from '../Shell';
import { C } from '../theme';
import { cues, scene } from '../timeline';

// 05 · Kita Dah Tak Peduli — the comments pile up around him; on "Pergi mampuslah" the headphones go on and
// the noise shrinks to nothing. He keeps playing.

const S = scene('s5');
const q = cues(S);

export const S5: React.FC = () => {
  const t = useT();
  const sp = useSpringAt();
  const tPergi = q.word('Pergi');
  const COMMENTS = [
    { text: 'beria gila', at: q.inLine(0, 'beria?') - 0.1, x: 70, y: 330, w: 330, tilt: -4, tail: 'right' as const },
    { text: 'rank bawah je berani', at: q.inLine(1, 'rank') - 0.1, x: 560, y: 420, w: 450, tilt: 3, tail: 'left' as const },
    { text: 'smurf la tu', at: q.inLine(1, 'bantai?') - 0.05, x: 40, y: 560, w: 330, tilt: 5, tail: 'right' as const },
    { text: 'noob sebenarnya', at: q.inLine(2, 'noob?') - 0.15, x: 620, y: 640, w: 400, tilt: -3, tail: 'left' as const },
    { text: 'tryhard', at: q.inLine(2, 'noob?') + 0.35, x: 120, y: 760, w: 250, tilt: -6, tail: 'right' as const },
  ];
  const on = ramp(t, tPergi - 0.05, tPergi + 0.35, easeInOut); // headphones on
  const hush = ramp(t, tPergi, tPergi + 0.8, easeInOut);
  const zoom = interpolate(t, [0, tPergi, tPergi + 0.5, S.seconds], [1.0, 1.06, 1.14, 1.1], { ...clamp, easing: easeInOut });
  const win = ramp(t, q.inLine(5, 'enjoy'), q.inLine(5, 'enjoy') + 0.4);

  return (
    <SceneShell scene={S} n={5}>
      <Camera zoom={zoom} y={880}>
        <DeskSet
          lightsDim={hush * 0.25}
          pose={{
            expr: t < tPergi ? 'bored' : t < tPergi + 1.4 ? 'calm' : 'smirk',
            tapping: true,
            headphones: on > 0.5 ? 'on' : 'neck',
            slump: 0.35,
            look: t < tPergi ? [0.5, 0.2] : [0, 0.7],
            glow: win > 0 ? C.gold : C.cyan,
          }}
        />
        <Svg>
          {/* headphones on: a soft ring of quiet around the head */}
          <circle cx={540} cy={720} r={160 + hush * 260} fill="none" stroke={C.cyan} strokeWidth={4} opacity={(1 - hush) * on * 0.6} />
          {COMMENTS.map((c, i) => {
            const k = sp(c.at, { damping: 11 });
            const gone = hush;
            const jx = wobble(t, 1.4, i) * 6 * (1 - gone);
            const jy = wobble(t, 1.1, i + 4) * 5 * (1 - gone);
            const toward = gone * 0.5;
            return (
              <g key={i} opacity={(t >= c.at ? 1 : 0) * (1 - gone)} transform={`translate(${jx + (540 - c.x - c.w / 2) * toward} ${jy + (720 - c.y) * toward})`} style={{ filter: `blur(${gone * 10}px)` }}>
                <Bubble x={c.x} y={c.y} w={c.w} h={86} k={k * (1 - gone * 0.6)} tail={c.tail} tilt={c.tilt} fill="rgba(18,20,40,0.95)" stroke={i % 2 ? C.lose : C.magenta}>
                  <Label x={c.w / 2} y={56} anchor="middle" size={36} color={C.text} weight={800}>{c.text}</Label>
                </Bubble>
              </g>
            );
          })}
          <g transform="translate(540 430) scale(0.62)" opacity={win * (1 - ramp(t, S.seconds - 0.6, S.seconds))}>
            <ResultBanner win k={win} />
          </g>
        </Svg>
      </Camera>
      {[0.6, 1.2, 2.6, 3.1, 4.4, 5.9, 9.6, 10.1, 10.9, 11.6, 12.2, 13.1].map((at, i) => <Sfx key={i} at={at} name="tap" volume={0.28} />)}
      {COMMENTS.map((c, i) => <Sfx key={`p${i}`} at={c.at} name="pop" volume={0.4} rate={0.9 + i * 0.06} />)}
      <Sfx at={tPergi - 0.05} name="muffle" volume={0.6} />
      <Sfx at={tPergi + 0.1} name="whoosh" volume={0.2} rate={0.8} />
      <Sfx at={q.inLine(5, 'enjoy')} name="victory" volume={0.25} />
    </SceneShell>
  );
};
