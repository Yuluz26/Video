// Renders the MLBB POV video: the full film, or any scenes on their own, then normalises loudness for TikTok.
//   node mlbb-pov/tools/render.mjs            # full film → mlbb-pov/output/MLBB_POV_Veteran_9x16.mp4
//   node mlbb-pov/tools/render.mjs 1 4 8      # scenes 1, 4 and 8 → mlbb-pov/output/scenes/S1_….mp4
// Set BROWSER_EXECUTABLE to use a specific Chromium.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const repo = path.resolve(root, '..');
const out = path.join(root, 'output');
const timeline = JSON.parse(fs.readFileSync(path.join(root, 'src/timeline.json'), 'utf8'));
const browser = process.env.BROWSER_EXECUTABLE ? [`--browser-executable=${process.env.BROWSER_EXECUTABLE}`] : [];
const slug = (s) => s.normalize('NFKD').replace(/[^\w]+/g, '_').replace(/^_|_$/g, '');

const render = (id, file) => {
  const raw = file.replace(/\.mp4$/, '_raw.mp4');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync('npx', ['remotion', 'render', 'mlbb-pov/src/index.ts', id, raw, '--public-dir=mlbb-pov/public', '--codec=h264', '--crf=16',
    '--audio-codec=aac', '--audio-bitrate=320k', '--pixel-format=yuv420p', '--log=error', ...browser], { cwd: repo, stdio: 'inherit' });
  // TikTok plays at about −14 LUFS; the picture is copied untouched
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', file], { stdio: 'inherit' });
  fs.rmSync(raw);
  console.log('wrote', path.relative(repo, file));
};

const scenes = process.argv.slice(2).map(Number).filter(Boolean);
if (!scenes.length) {
  render('MLBB-POV', path.join(out, 'MLBB_POV_Veteran_9x16.mp4'));
} else {
  for (const n of scenes) {
    const s = timeline.scenes[n - 1];
    if (!s) throw new Error(`no scene ${n}`);
    render(`MLBB-S${n}`, path.join(out, 'scenes', `S${n}_${slug(s.title)}.mp4`));
  }
}
