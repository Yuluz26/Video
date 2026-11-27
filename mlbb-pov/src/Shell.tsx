import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { clamp, easeOut, useT } from './anim';
import { Captions } from './Captions';
import type { Scene } from './timeline';
import { C, DISPLAY, SANS } from './theme';

// Everything every scene shares: its voice track, the chapter mark, the subtitles, edge fades and a vignette.

export const Sfx: React.FC<{ at: number; name: string; volume?: number; rate?: number }> = ({ at, name, volume = 0.5, rate = 1 }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(at * fps))} layout="none">
      <Audio src={staticFile(`audio/${name}.wav`)} volume={volume} playbackRate={rate} />
    </Sequence>
  );
};

const Chapter: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const t = useT();
  const k = interpolate(t, [0.15, 0.7], [0, 1], { ...clamp, easing: easeOut });
  const out = interpolate(t, [3.4, 4.0], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 64, top: 150, opacity: Math.min(k, out), transform: `translateX(${(1 - k) * -24}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontFamily: DISPLAY, fontSize: 40, color: C.gold }}>{String(n).padStart(2, '0')}</span>
        <span style={{ width: 70 * k, height: 3, background: C.gold }} />
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: C.text, textTransform: 'uppercase' }}>{title}</span>
      </div>
    </div>
  );
};

export const SceneShell: React.FC<{ scene: Scene; n: number; children: React.ReactNode; captionY?: number; hideCaptions?: (t: number) => boolean; fadeOut?: boolean }> = ({ scene, n, children, captionY, hideCaptions, fadeOut = true }) => {
  const t = useT();
  const fadeIn = interpolate(t, [0, 0.22], [1, 0], clamp);
  const fadeOutK = fadeOut ? interpolate(t, [scene.seconds - 0.2, scene.seconds], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: C.bg0, overflow: 'hidden' }}>
      <Audio src={staticFile(scene.audio)} />
      {children}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }} />
      <Chapter n={n} title={scene.title} />
      <Captions scene={scene} y={captionY} hide={hideCaptions} />
      <AbsoluteFill style={{ background: '#000', opacity: Math.max(fadeIn, fadeOutK) }} />
    </AbsoluteFill>
  );
};

// A whole-frame camera: scale about a focus point, plus a slow handheld drift.
export const Camera: React.FC<{ zoom: number; x?: number; y?: number; drift?: number; children: React.ReactNode; rotate?: number }> = ({ zoom, x = 540, y = 960, drift = 1, children, rotate = 0 }) => {
  const t = useT();
  const dx = Math.sin(t * 0.37) * 6 * drift;
  const dy = Math.cos(t * 0.29) * 5 * drift;
  return (
    <AbsoluteFill style={{ transformOrigin: `${x}px ${y}px`, transform: `translate(${dx}px, ${dy}px) scale(${zoom}) rotate(${rotate}deg)` }}>{children}</AbsoluteFill>
  );
};

// A layer of SVG at frame size.
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; h?: number }> = ({ children, style, h = 1920 }) => (
  <svg width={1080} height={h} viewBox={`0 0 1080 ${h}`} style={{ position: 'absolute', inset: 0, overflow: 'visible', ...style }}>
    {children}
  </svg>
);
