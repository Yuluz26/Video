import data from './timeline.json';

// Written by tools/tts.py from the generated voice-over: every scene's length, every line and every word,
// in seconds from the scene's start. Nothing in the video is timed by hand against the audio.
export type Word = { w: string; key: boolean; start: number; end: number };
export type Line = { speaker: 'narrator' | 'kawan'; text: string; start: number; end: number; words: Word[]; file: string };
export type Scene = { id: string; title: string; audio: string; seconds: number; frames: number; from: number; lines: Line[] };

export const TIMELINE = data as unknown as { fps: number; engine: string; frames: number; scenes: Scene[] };
export const FPS = TIMELINE.fps;
export const scene = (id: string) => TIMELINE.scenes.find((s) => s.id === id)!;

const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');

// Cues: the time (s, scene-relative) a line or a spoken word starts, so animation lands on the voice.
export const cues = (s: Scene) => ({
  line: (i: number) => s.lines[i],
  // the n-th occurrence (0-based) of a word in the scene
  word: (w: string, n = 0) => {
    const hits = s.lines.flatMap((l) => l.words).filter((x) => bare(x.w) === bare(w));
    const hit = hits[Math.min(n, hits.length - 1)];
    if (!hit) throw new Error(`cue: "${w}" is not spoken in ${s.id}`);
    return hit.start;
  },
  // a word within a given line
  inLine: (i: number, w: string, n = 0) => {
    const hits = s.lines[i].words.filter((x) => bare(x.w) === bare(w));
    const hit = hits[Math.min(n, hits.length - 1)];
    if (!hit) throw new Error(`cue: "${w}" is not in line ${i} of ${s.id}`);
    return hit.start;
  },
});
