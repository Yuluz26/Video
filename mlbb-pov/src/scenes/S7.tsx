import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { blink, clamp, easeInOut, ramp, useT, wobble } from '../anim';
import { Gamer } from '../art/Gamer';
import { CAST, Player } from '../art/Players';
import { Bubble, Label, ResultBanner } from '../art/UI';
import { DeskSet } from '../Set';
import { Camera, SceneShell, Sfx, Svg } from '../Shell';
import { C, SANS } from '../theme';
import { cues, scene } from '../timeline';

// 07 · Sebab Sebenar — top: us, back then, at the high ranks; bottom: the low-rank players now facing us.
// The split leans toward whichever side the line is about, then closes on him: he knows what he is doing.

const S = scene('s7');
const q = cues(S);
const TOP = 170;
const BOTTOM = 1390;
const GAP = 16;

const Half: React.FC<{ y: number; h: number; tint: string; label: string; sub: string; accent: string; children: React.ReactNode; enter: number; side: 1 | -1 }> = ({ y, h, tint, label, sub, accent, children, enter, side }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, height: h, overflow: 'hidden', transform: `translateX(${(1 - enter) * 1080 * side}px)`, borderTop: `3px solid ${accent}`, background: tint }}>
    <div style={{ position: 'absolute', left: 0, top: (h - 600) / 2, width: 1080, height: 600 }}>{children}</div>
    <div style={{ position: 'absolute', left: 40, top: 26, display: 'flex', gap: 14, alignItems: 'baseline' }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: accent }}>{label}</span>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.dim }}>{sub}</span>
    </div>
  </div>
);

export const S7: React.FC = () => {
  const t = useT();
  const tDiorang = q.inLine(0, 'diorang');
  const tAtas = q.inLine(0, 'rank');
  const tSeimbang = q.inLine(1, 'tak');
  const tDulu = q.line(2).start;
  const tTerseksa = q.inLine(2, 'terseksa');
  const tSekarang = q.line(3).start;
  const tSebahagian = q.inLine(3, 'sebahagian');
  const tMasalah = q.inLine(3, 'masalah');
  const tSedar = q.line(4).start;

  const split = interpolate(t, [tDulu - 0.4, tDulu, tSekarang - 0.4, tSekarang, tSedar - 0.5], [0.5, 0.68, 0.68, 0.32, 0.32], { ...clamp, easing: easeInOut });
  const avail = BOTTOM - TOP - GAP;
  const hTop = avail * split;
  const hBot = avail - hTop;
  const enterTop = ramp(t, 0.05, 0.55);
  const enterBot = ramp(t, 0.25, 0.75);
  const close = ramp(t, tSedar - 0.5, tSedar, easeInOut);
  const lose = (at: number, dur = 1.6) => ramp(t, at, at + 0.15) * (1 - ramp(t, at + dur, at + dur + 0.3));
  const shakeTop = t > tTerseksa && t < tTerseksa + 0.5 ? Math.sin(t * 70) * 8 : 0;
  const tilt = interpolate(t, [tSeimbang - 0.3, tSeimbang + 0.3], [0, 1], { ...clamp, easing: easeInOut }) * (1 - ramp(t, q.line(1).end + 0.2, q.line(1).end + 0.6));

  return (
    <SceneShell scene={S} n={7} captionY={1440}>
      <AbsoluteFill style={{ opacity: 1 - close }}>
        <AbsoluteFill style={{ background: C.bg0 }} />
        {/* DULU: us at the high ranks, stuck with a team that is not playing the same game */}
        <Half y={TOP} h={hTop} tint="linear-gradient(180deg, #0b1430, #070a1a)" label="DULU" sub="RANK ATAS" accent={C.cyan} enter={enterTop} side={-1}>
          <Svg h={600}>
            <g transform={`translate(${310 + shakeTop} 150) scale(0.78)`}>
              <Gamer expr={t > tTerseksa - 0.2 ? 'annoyed' : 'tired'} idPrefix="s7past" blink={blink(t, 2)} breathe={Math.sin(t * 1.6)} glow={C.lose} look={[0, 0.7]} tap={Math.max(0, Math.sin(t * 15)) ** 6} />
            </g>
            <g transform="translate(540 120) scale(0.62)" opacity={Math.max(lose(tAtas - 0.1), lose(tTerseksa - 0.1), lose(7.0, 1.4))}>
              <ResultBanner win={false} k={Math.max(ramp(t, tAtas - 0.1, tAtas + 0.3), ramp(t, tTerseksa - 0.1, tTerseksa + 0.3), ramp(t, 7.0, 7.3))} />
            </g>
            {[
              { text: 'jungle mana??', x: 40, y: 230, at: 1.0 },
              { text: 'aku afk', x: 760, y: 300, at: 3.0 },
              { text: 'ff 10 minit', x: 700, y: 420, at: tTerseksa + 0.2 },
            ].map((b, i) => (
              <g key={i} opacity={ramp(t, b.at, b.at + 0.15)}>
                <Bubble x={b.x} y={b.y} w={290} h={64} k={ramp(t, b.at, b.at + 0.25)} tail={b.x > 500 ? 'left' : 'right'} fill="rgba(12,14,30,0.95)" stroke={C.faint}>
                  <Label x={145} y={42} anchor="middle" size={28} color={C.text} weight={800}>{b.text}</Label>
                </Bubble>
              </g>
            ))}
          </Svg>
        </Half>
        {/* SEKARANG: the low-rank players across from us; we are the "smurf" in their match */}
        <Half y={TOP + hTop + GAP} h={hBot} tint="linear-gradient(180deg, #1c0b1c, #0b0610)" label="SEKARANG" sub="RANK BAWAH" accent={C.magenta} enter={enterBot} side={1}>
          <Svg h={600}>
            <g transform="translate(20 150) scale(0.86)">
              <Player look={CAST.danial} id="s7d" expr={t > tDiorang ? 'raging' : 'sweat'} blink={blink(t, 4)} shake={t > tDiorang + 0.3 && t < tDiorang + 1.2 ? t : 0} />
            </g>
            <g transform="translate(330 170) scale(0.82)">
              <Player look={CAST.kumar} id="s7k" expr={t > tDiorang + 0.4 ? 'frustrated' : 'neutral'} blink={blink(t, 6)} />
            </g>
            <g transform="translate(330 110) scale(0.55)" opacity={Math.max(lose(tDiorang, 2.4), lose(tSeimbang, 1.6), lose(tSekarang + 0.3, 3))}>
              <ResultBanner win={false} k={Math.max(ramp(t, tDiorang, tDiorang + 0.3), ramp(t, tSeimbang, tSeimbang + 0.3), ramp(t, tSekarang + 0.3, tSekarang + 0.6))} />
            </g>
            {/* us, on the other side of their screen: calm, winning */}
            <g transform={`translate(${780 - ramp(t, tSebahagian - 0.2, tSebahagian + 0.4) * 40} 200)`}>
              <rect x={-30} y={-20} width={300} height={380} rx={18} fill="rgba(255,210,90,0.06)" stroke={t > tMasalah && t < tMasalah + 1.2 ? C.lose : C.gold} strokeWidth={t > tMasalah && t < tMasalah + 1.2 ? 6 : 3} opacity={0.9} />
              <g transform="translate(-20 20) scale(0.42)">
                <Gamer expr="calm" idPrefix="s7now" blink={blink(t, 9)} breathe={Math.sin(t * 1.6)} glow={C.gold} slump={0.4} tap={Math.max(0, Math.sin(t * 15 + 1)) ** 6} />
              </g>
              <g transform="translate(120 -2) scale(0.36)"><ResultBanner win k={1} /></g>
              <g opacity={ramp(t, tMasalah, tMasalah + 0.2) * (1 - ramp(t, tMasalah + 1.4, tMasalah + 1.8))}>
                <rect x={10} y={318} width={220} height={44} rx={6} fill={C.lose} />
                <Label x={120} y={348} anchor="middle" size={24} color="#fff" weight={800} spacing={3}>MASALAHNYA</Label>
              </g>
            </g>
          </Svg>
        </Half>
        {/* "tak seimbang": a scale tipping on the seam */}
        <Svg>
          <g transform={`translate(540 ${TOP + hTop + GAP / 2})`} opacity={ramp(t, tSeimbang - 0.4, tSeimbang - 0.1) * (1 - ramp(t, q.line(1).end + 0.2, q.line(1).end + 0.6))}>
            <circle r={70} fill={C.bg0} stroke={C.gold} strokeWidth={4} />
            <path d="M0,-40 L0,40 M-24,40 L24,40" stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
            <g transform={`rotate(${tilt * 18 + wobble(t, 2, 1) * 2 * tilt})`}>
              <path d="M-46,-30 L46,-30" stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
              <path d="M-46,-30 L-58,0 L-34,0 Z M46,-30 L34,0 L58,0 Z" fill={C.gold} />
            </g>
          </g>
        </Svg>
      </AbsoluteFill>
      {/* and he knows */}
      <AbsoluteFill style={{ opacity: close }}>
        <Camera zoom={interpolate(t, [tSedar - 0.5, S.seconds], [2.0, 2.15], clamp)} y={700} drift={0.4}>
          <DeskSet lightsDim={0.5} pose={{ expr: t > q.inLine(4, 'buat.') - 0.2 ? 'knowing' : 'calm', look: t > q.inLine(4, 'sedar') ? [0, -0.1] : [0, 0.7], tapping: t < q.inLine(4, 'sedar'), slump: 0.2 }} />
        </Camera>
      </AbsoluteFill>
      <Sfx at={0.05} name="whoosh" volume={0.3} />
      <Sfx at={0.25} name="whoosh" volume={0.25} rate={1.1} />
      <Sfx at={tDiorang} name="defeat" volume={0.3} />
      <Sfx at={tAtas - 0.1} name="defeat" volume={0.3} rate={0.92} />
      <Sfx at={7.0} name="defeat" volume={0.2} />
      <Sfx at={tSeimbang} name="glitch" volume={0.3} />
      <Sfx at={tTerseksa - 0.1} name="defeat" volume={0.3} rate={0.88} />
      <Sfx at={tSekarang + 0.3} name="defeat" volume={0.22} />
      <Sfx at={tSebahagian} name="victory" volume={0.22} />
      <Sfx at={tMasalah} name="glitch" volume={0.3} rate={0.8} />
      <Sfx at={tSedar - 0.5} name="whoosh" volume={0.25} rate={0.8} />
      <Sfx at={q.inLine(4, 'sedar')} name="impact" volume={0.3} />
    </SceneShell>
  );
};
