import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { blink, clamp, easeInOut, ramp, useSpringAt, useT, wobble } from '../anim';
import { Player, CAST } from '../art/Players';
import { Room } from '../art/Room';
import { HeroIcon, Label, Meter, Panel, RankBadge } from '../art/UI';
import { DeskSet } from '../Set';
import { Camera, SceneShell, Sfx, Svg } from '../Shell';
import { C, SANS } from '../theme';
import { cues, scene } from '../timeline';

// 04 · Reaksi Player Lain — the profile gets looked at: one player impressed, one puzzled, one annoyed enough
// to say it out loud. Meanwhile "kita" is just leaning back.

const S = scene('s4');
const q = cues(S);

export const S4: React.FC = () => {
  const t = useT();
  const sp = useSpringAt();
  const tKagum = q.word('kagum');
  const tPelik = q.word('pelik');
  const kawan = q.line(2);
  const tSantai = q.line(3).start;

  const outro = ramp(t, tSantai - 0.35, tSantai, easeInOut); // cut to him relaxing
  const focusWei = ramp(t, kawan.start - 0.4, kawan.start);
  const card = sp(0.25, { damping: 15 });
  const danial = sp(tKagum - 0.15, { damping: 11 });
  const aisyah = sp(tPelik - 0.25, { damping: 11 });
  const wei = sp(kawan.start - 0.4, { damping: 13 });

  // the friend's words, revealed as he says them (they are his subtitles)
  const said = kawan.words.filter((w) => t >= w.start - 0.05);

  return (
    <SceneShell scene={S} n={4} hideCaptions={(x) => x > kawan.start - 0.1 && x < kawan.end + 0.5}>
      <AbsoluteFill style={{ opacity: 1 - outro }}>
        <Room t={t} lightsDim={0.5} />
        <AbsoluteFill style={{ background: 'rgba(6,7,15,0.62)' }} />
        <Svg>
          {/* the profile everyone is looking at */}
          <g transform={`translate(110 ${250 - focusWei * 60}) scale(${0.9 + 0.1 * card})`} opacity={card * (1 - focusWei * 0.55)}>
            <Panel x={0} y={0} w={860} h={360} accent={C.magenta}>
              <g transform="translate(150 150)"><HeroIcon id="s4me" size={1.3} /></g>
              <Label x={150} y={290} anchor="middle" size={32} color={C.text} weight={800}>santai.je</Label>
              <g transform="translate(150 330)"><RankBadge tier="mythic" id="s4m" size={0.3} /></g>
              <Meter x={300} y={110} w={500} k={0.14} color={C.cyan} label="Jumlah match" word="sikit" />
              <Meter x={300} y={210} w={500} k={0.92} color={C.gold} label="Win rate" word="tinggi" />
              <Label x={300} y={312} size={22} color={C.dim} weight={700}>Hero kegemaran: yang sama, setiap match</Label>
            </Panel>
          </g>
          {/* impressed */}
          <g transform={`translate(${20 - focusWei * 60} ${840 + (1 - danial) * 300 + focusWei * 120}) scale(${1.0 - focusWei * 0.15})`} opacity={Math.min(1, danial * 1.5) * (1 - focusWei * 0.6)}>
            <Player look={CAST.danial} id="s4d" expr="amazed" blink={blink(t, 3)} />
            {[0, 1, 2].map((i) => {
              const a = t * 2 + i * 2.1;
              return <path key={i} transform={`translate(${120 + i * 80 + Math.sin(a) * 10} ${70 - ((t * 40 + i * 30) % 60)}) scale(${0.6 + 0.4 * Math.sin(a * 1.3) ** 2})`} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill={C.gold} opacity={ramp(t, tKagum, tKagum + 0.3)} />;
            })}
          </g>
          {/* puzzled */}
          <g transform={`translate(${660 + focusWei * 60} ${840 + (1 - aisyah) * 300 + focusWei * 120}) scale(${1.0 - focusWei * 0.15})`} opacity={Math.min(1, aisyah * 1.5) * (1 - focusWei * 0.6)}>
            <Player look={CAST.aisyah} id="s4a" expr="confused" blink={blink(t, 5)} />
            {[0, 1].map((i) => (
              <text key={i} x={300 + i * 50} y={110 - i * 40 + Math.sin(t * 4 + i) * 8} fontFamily={SANS} fontWeight={800} fontSize={70 - i * 16} fill={C.cyan} opacity={ramp(t, tPelik + i * 0.2, tPelik + 0.3 + i * 0.2)} transform={`rotate(${12 - i * 20} ${300 + i * 50} ${110 - i * 40})`}>?</text>
            ))}
          </g>
          {/* the one who says it */}
          <g transform={`translate(${340} ${860 + (1 - wei) * 500}) scale(1.05)`} opacity={Math.min(1, wei * 1.5)}>
            <Player look={CAST.wei} id="s4w" expr={t > q.inLine(2, 'Immortal') ? 'frustrated' : 'sweat'} blink={blink(t, 7)} shake={t > q.inLine(2, 'Immortal') && t < kawan.end ? t : 0} />
          </g>
          <g opacity={focusWei * (1 - ramp(t, kawan.end + 0.3, kawan.end + 0.6))}>
            <g transform={`translate(${Math.sin(t * 1.7) * 3} ${wobble(t, 0.8, 2) * 3})`}>
              {(() => {
                const k = sp(kawan.start - 0.15, { damping: 12 });
                const rows = [kawan.words.slice(0, 6), kawan.words.slice(6)];
                return (
                  <g>
                    <path d="M520,795 L470,860 L590,800 Z" fill="#f4f1ea" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={Math.min(1, k * 2)} />
                    <g transform={`translate(540 640) scale(${Math.max(0.01, k)}) translate(-540 -640)`}>
                      <rect x={50} y={500} width={980} height={300} rx={60} fill="#f4f1ea" stroke={C.ink} strokeWidth={6} />
                      <rect x={480} y={790} width={90} height={14} fill="#f4f1ea" />
                      {rows.map((row, r) => (
                        <text key={r} x={540} y={620 + r * 96} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill={C.ink}>
                          {row.map((w, i) => (
                            <tspan key={i} fill={w.key ? C.magenta : C.ink} opacity={said.includes(w) ? 1 : 0.18}>{(i ? ' ' : '') + w.w}</tspan>
                          ))}
                        </text>
                      ))}
                    </g>
                  </g>
                );
              })()}
            </g>
          </g>
        </Svg>
      </AbsoluteFill>
      {/* meanwhile: leaning back, unbothered */}
      <AbsoluteFill style={{ opacity: outro }}>
        <Camera zoom={interpolate(t, [tSantai - 0.3, S.seconds], [1.18, 1.1], { ...clamp, easing: easeInOut })} y={820}>
          <DeskSet pose={{ expr: 'calm', tapping: true, slump: 0.55, lean: -3, look: [0.2, 0.7] }} />
        </Camera>
      </AbsoluteFill>
      <Sfx at={0.25} name="whoosh" volume={0.2} />
      <Sfx at={tKagum - 0.15} name="pop" volume={0.4} />
      <Sfx at={tKagum + 0.1} name="ping" volume={0.25} rate={1.2} />
      <Sfx at={tPelik - 0.25} name="pop" volume={0.4} rate={0.9} />
      <Sfx at={kawan.start - 0.4} name="pop" volume={0.45} rate={0.8} />
      <Sfx at={tSantai - 0.35} name="whoosh" volume={0.25} />
      {[tSantai + 0.4, tSantai + 1.1, tSantai + 1.6].map((at, i) => <Sfx key={i} at={at} name="tap" volume={0.25} />)}
    </SceneShell>
  );
};
