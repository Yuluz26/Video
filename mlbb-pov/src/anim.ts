import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

// Scene time in seconds (scenes are Sequences, so the frame is already scene-relative).
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// 0 → 1 between two times, eased.
export const ramp = (t: number, a: number, b: number, ease = easeOut) =>
  interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

// in at a, out at b (each over `d` seconds)
export const window_ = (t: number, a: number, b: number, d = 0.25) =>
  Math.min(ramp(t, a, a + d), 1 - ramp(t, b - d, b, easeInOut));

// A spring that starts at time `at` (s).
export const useSpringAt = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (at: number, config: { stiffness?: number; damping?: number; mass?: number } = {}) =>
    spring({ frame: frame - Math.round(at * fps), fps, config: { stiffness: 180, damping: 14, mass: 0.8, ...config } });
};

// Deterministic noise for idle motion (breathing, hand jitter, drifting camera).
export const wobble = (t: number, speed = 1, seed = 0) =>
  Math.sin(t * speed * 2.1 + seed) * 0.6 + Math.sin(t * speed * 3.7 + seed * 1.7) * 0.4;

// Natural blinking: closed for ~0.12 s every few seconds, at irregular but fixed moments.
export const blink = (t: number, seed = 0) => {
  const period = 3.4 + (seed % 3) * 0.6;
  const p = (t + seed * 1.3) % period;
  const q = (t + seed * 2.9) % (period * 2.7);
  const one = p < 0.13 ? Math.sin((p / 0.13) * Math.PI) : 0;
  const two = q > 0.2 && q < 0.33 ? Math.sin(((q - 0.2) / 0.13) * Math.PI) : 0;
  return Math.max(one, two);
};

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
