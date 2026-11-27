# POV: Bila Player Veteran Dah Penat Dengan Matchmaking MLBB

An animated, illustrated storytelling video (1080×1920, 60 fps, about 2:15) told as "kita", veteran players
who got tired of matchmaking and found their own way to play. Everything in it is made here: SVG
illustrations, character, interface, voice-over, subtitles, music and sound effects.

Output: `output/MLBB_POV_Veteran_9x16.mp4` (full film) and `output/scenes/S1_…mp4 … S8_…mp4` (each scene).

## Pipeline

```
script/script.json ──tools/tts.py──▶ public/voice/*.wav + src/timeline.json ──▶ Remotion scenes
                                                         │
                                         tools/audio.py ─┴─▶ public/audio/music.wav + SFX
```

1. **Script** (`script/script.json`): every voice-over line in order, per scene, with the speaker
   (`narrator` or `kawan`), the pause after it, and `*keywords*` for the animated subtitles.
   `script/lexicon.json` holds spoken spellings for gaming words ("rank" → "rengk", "Mythic" → "mitik")
   so a Malay voice says them the way players do. Subtitles always show the script's own spelling.
2. **Voice** (`tools/tts.py`): synthesises each line, trims and masters it (light EQ, compression, a
   little room), joins each scene with its pauses, and times every word. Word times come from the audio
   itself (faster-whisper word timestamps aligned to the script), so subtitles and animation cues follow
   the real voice. Scene lengths come from the voice too; nothing is timed by hand.
3. **Music and SFX** (`tools/audio.py`): an original 86 BPM A-minor bed, synthesised with numpy, whose mix
   changes per scene (tense drone in 2 and 7, fuller groove in 3 and 6, thin pad at the end), plus taps,
   victory, defeat, rank-up, new-account, page flip, pops, glitch, lock-in, muffle and an impact. No
   samples or third-party audio.
4. **Video** (`src/`): React + TypeScript + Remotion. `scenes/S1.tsx … S8.tsx` read their cues from
   `timeline.ts` (`cues(scene).word('Mythic.')` = when that word is spoken). The music dips under the voice
   (`Video.tsx`), and `tools/render.mjs` normalises the final mix to −14 LUFS for TikTok.

## Voice engines

| Engine | Quality | Needs |
|---|---|---|
| `google` | Natural ms-MY neural voices (Wavenet) | A Google Cloud API key with Text-to-Speech enabled |
| `espeak` | Intelligible but robotic | `apt install espeak-ng` (offline) |
| `files` | A real voice | One recorded WAV per line in `recorded/` |

**The current render uses `espeak`.** Google Cloud TTS was reachable from the build machine but needs an API
key, and none was provided. ElevenLabs and Microsoft's voices were blocked by the network, and the only
offline neural Malay model found (`@revolab/revolab-edge`) is proprietary, so it was not used. To switch
to Google:

```bash
cp mlbb-pov/.env.example mlbb-pov/.env
```
Set `GOOGLE_TTS_API_KEY=` in `mlbb-pov/.env` (Cloud console → APIs & Services → enable Cloud Text-to-Speech
API → Credentials → API key), then rebuild voice, music (it follows the new scene lengths) and the film:
```bash
npm run mlbb:tts
```
```bash
npm run mlbb:audio
```
```bash
npm run mlbb:render
```

No engine speaks a true Johor accent. For that, have a person read `script/script.json`, save one WAV per
line as `mlbb-pov/recorded/s1_01.wav`, `s1_02.wav` … (scene, line), and run `TTS_ENGINE=files npm run mlbb:tts`:
the same mastering, word timing and scene lengths are applied to the recordings.

## Preview, edit, render

```bash
npm install
```
```bash
pip install numpy faster-whisper    # faster-whisper is optional (word timing)
```
```bash
npm run mlbb:tts && npm run mlbb:audio
```
```bash
npm run mlbb:studio                 # live preview: compositions MLBB-POV, MLBB-S1 … MLBB-S8, MLBB-Lab
```
```bash
npm run mlbb:render                 # full film
```
```bash
npm run mlbb:scene -- 3 7           # scenes 3 and 7 on their own
```

Editing:

- **Words**: change `script/script.json`, then `mlbb:tts` and `mlbb:audio`. Scenes look up their cues by
  word, so if you remove a word a scene animates on, its `cues(...)` call throws and names the word.
- **Pronunciation**: add to `script/lexicon.json` (per engine).
- **Voices and pace**: `VOICES` in `tools/tts.py`.
- **Art**: `src/art/Gamer.tsx` (the main character, with expressions as props), `Players.tsx` (the
  other players), `Room.tsx`, `UI.tsx` (rank badges, hero icon, phone, panels, result banner), `Battle.tsx`.
  The `MLBB-Lab` composition shows the whole cast and kit on one frame.
- **Colours and fonts**: `src/theme.ts`. Fonts are Anton and Plus Jakarta Sans (OFL, in `public/fonts`).

## Notes on content

- The interface is original and only *inspired* by mobile MOBA menus: no game logos, hero art or badges
  are copied, and the hero "kita" always plays is an original design.
- No statistics are made up: win rate and match count appear as masked values (`••%`) or as words
  ("sikit", "tinggi").
- The other players (Danial, Aisyah, Kumar, Wei) are invented.
