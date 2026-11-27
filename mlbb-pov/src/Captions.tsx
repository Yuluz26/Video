import React from 'react';
import { interpolate } from 'remotion';
import { clamp, easeOut, useT } from './anim';
import type { Line, Scene, Word } from './timeline';
import { C, DISPLAY, SANS } from './theme';

// Subtitles straight from the voice-over's word timings: a line is shown in chunks that fit two rows,
// each word lights up as it is spoken, and keywords land in the display face, in gold.

const MAX_CHARS = 30;

type Chunk = { words: Word[]; start: number; end: number; speaker: Line['speaker'] };

const chunksOf = (line: Line, nextStart: number): Chunk[] => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of line.words) {
    const add = w.w.length + (cur.length ? 1 : 0);
    // break before overflowing, or after a comma once the chunk has some weight
    if (cur.length && len + add > MAX_CHARS) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += add;
    if (/[,]$/.test(w.w) && len > MAX_CHARS * 0.55) {
      out.push(cur);
      cur = [];
      len = 0;
    }
  }
  if (cur.length) out.push(cur);
  return out.map((words, i) => ({
    words,
    start: words[0].start - 0.08,
    end: i < out.length - 1 ? out[i + 1][0].start - 0.08 : Math.min(line.end + 0.45, nextStart - 0.08),
    speaker: line.speaker,
  }));
};

export const Captions: React.FC<{ scene: Scene; y?: number; hide?: (t: number) => boolean }> = ({ scene, y = 1470, hide }) => {
  const t = useT();
  if (hide?.(t)) return null;
  const chunks = scene.lines.flatMap((l, i) => chunksOf(l, scene.lines[i + 1]?.start ?? scene.seconds));
  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const inK = interpolate(t, [chunk.start, chunk.start + 0.16], [0, 1], { ...clamp, easing: easeOut });
  const outK = interpolate(t, [chunk.end - 0.12, chunk.end], [1, 0], clamp);
  const kawan = chunk.speaker === 'kawan';
  return (
    <div
      style={{
        position: 'absolute', left: 70, right: 70, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center',
        opacity: Math.min(inK, outK), transform: `translateY(${(1 - inK) * 18}px)`,
      }}
    >
      {kawan && (
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: C.cyan, marginBottom: 10 }}>PLAYER LAIN</div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: 16, rowGap: 4, textAlign: 'center' }}>
        {chunk.words.map((w, i) => {
          const said = t >= w.start;
          const pop = interpolate(t, [w.start, w.start + 0.09, w.start + 0.24], [0.6, 1.12, 1], { ...clamp, easing: easeOut });
          const shadow = '0 4px 0 rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.65)';
          if (w.key) {
            return (
              <span
                key={i}
                style={{
                  fontFamily: DISPLAY, fontSize: 82, lineHeight: 1.08, color: said ? C.gold : 'rgba(255,255,255,0.28)', textTransform: 'uppercase',
                  letterSpacing: 1, display: 'inline-block', transform: `scale(${said ? pop : 1}) rotate(${said ? (i % 2 ? 1.5 : -1.5) * (pop - 1) * 8 : 0}deg)`,
                  textShadow: shadow, WebkitTextStroke: '2px rgba(7,8,15,0.9)',
                }}
              >
                {w.w}
              </span>
            );
          }
          return (
            <span
              key={i}
              style={{
                fontFamily: SANS, fontWeight: 800, fontSize: 62, lineHeight: 1.2, color: said ? (kawan ? '#dff8ff' : C.text) : 'rgba(255,255,255,0.28)',
                display: 'inline-block', transform: `scale(${said ? Math.min(pop, 1.04) : 1})`, textShadow: shadow,
                fontStyle: kawan ? 'italic' : 'normal',
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
