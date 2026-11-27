"""Voice-over for the MLBB POV video: one WAV per line, one WAV per scene, and src/timeline.json.

    python mlbb-pov/tools/tts.py                # engine from mlbb-pov/.env (TTS_ENGINE), else auto
    TTS_ENGINE=espeak python mlbb-pov/tools/tts.py

Engines
  google  Google Cloud Text-to-Speech, ms-MY neural voices. Needs GOOGLE_TTS_API_KEY in mlbb-pov/.env, or a
          network secret for texttospeech.googleapis.com that the proxy adds (set GOOGLE_TTS_VIA_PROXY=1).
  espeak  espeak-ng, Malay (ms), fully offline. Always available (apt install espeak-ng); less natural.
  files   a human recording: one WAV per line in mlbb-pov/recorded/ (s1_01.wav, s1_02.wav, ...).
  auto    google when a key or proxy secret is configured and answers, otherwise espeak.

Word timings for the subtitles come from the spoken audio itself: faster-whisper (WHISPER_MODEL = a local
model directory) transcribes each line with word timestamps and the script's words are aligned to it. Words
it misses are placed between their aligned neighbours by syllable count. Without faster-whisper, every word
is placed by syllable count inside the line's measured speech.
"""

from __future__ import annotations

import json
import os
import re
import base64
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "script" / "script.json"
LEXICON = ROOT / "script" / "lexicon.json"
VOICE_DIR = ROOT / "public" / "voice"
TIMELINE = ROOT / "src" / "timeline.json"
FPS = 60
SR = 48000


def load_env() -> None:
    env = ROOT / ".env"
    if not env.exists():
        return
    for line in env.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


# ───────────────────────── text

def plain(text: str) -> str:
    return text.replace("*", "")


def words_of(text: str) -> list[dict]:
    """The subtitle words of a line, keeping punctuation on the word and the *keyword* marks as a flag."""
    out = []
    key = False
    for tok in text.split():
        starts = tok.startswith("*")
        if starts:
            key = True
        clean = tok.replace("*", "")
        out.append({"w": clean, "key": key})
        if tok.rstrip(".,?!").endswith("*"):
            key = False
    return out


def spoken(text: str, lexicon: dict[str, str]) -> str:
    s = plain(text)
    for word in sorted(lexicon, key=len, reverse=True):
        s = re.sub(rf"(?<![\w-]){re.escape(word)}(?![\w-])", lexicon[word], s, flags=re.IGNORECASE)
    return s


def syllables(word: str) -> int:
    return max(1, len(re.findall(r"[aeiouy]+", word.lower())))


# ───────────────────────── engines

VOICES = {
    # espeak-ng: voice+variant, speed (wpm), pitch (0-99)
    "espeak": {
        "narrator": {"voice": "ms+m1", "speed": 176, "pitch": 34},
        # the friend: same clear variant, higher and quicker, then shifted up in master_line (a younger voice)
        "kawan": {"voice": "ms+m1", "speed": 170, "pitch": 54, "shift": 1.04},
    },
    "google": {
        "narrator": {"name": os.environ.get("GOOGLE_VOICE_NARRATOR", "ms-MY-Wavenet-B"), "rate": 1.04, "pitch": -1.0},
        "kawan": {"name": os.environ.get("GOOGLE_VOICE_KAWAN", "ms-MY-Wavenet-D"), "rate": 1.1, "pitch": 2.5},
    },
}


def run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if r.returncode:
        raise RuntimeError(f"{cmd[0]} failed ({r.returncode}): {r.stderr.strip()[-600:]}")


def synth_espeak(text: str, speaker: str, out: Path) -> None:
    v = VOICES["espeak"][speaker]
    run(["espeak-ng", "-v", v["voice"], "-s", str(v["speed"]), "-p", str(v["pitch"]), "-a", "170", "-g", "2", "-w", str(out), text])
    if not out.exists():
        raise RuntimeError(f"espeak-ng wrote nothing for: {text}")


def google_request(path: str, body: dict | None = None) -> dict:
    url = f"https://texttospeech.googleapis.com/v1/{path}"
    headers = {"Content-Type": "application/json"}
    key = os.environ.get("GOOGLE_TTS_API_KEY")
    if key:
        headers["X-Goog-Api-Key"] = key
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data else "GET")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())


def synth_google(text: str, speaker: str, out: Path) -> None:
    v = VOICES["google"][speaker]
    res = google_request("text:synthesize", {
        "input": {"text": text},
        "voice": {"languageCode": "ms-MY", "name": v["name"]},
        "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 24000, "speakingRate": v["rate"], "pitch": v["pitch"]},
    })
    out.write_bytes(base64.b64decode(res["audioContent"]))


RECORDED = ROOT / "recorded"
_current = {"key": ""}


def synth_files(text: str, speaker: str, out: Path) -> None:
    """A human read: recorded/<scene>_<line>.wav (e.g. recorded/s1_01.wav), used as is."""
    src = RECORDED / f"{_current['key']}.wav"
    if not src.exists():
        raise RuntimeError(f"missing recording {src} for: {text}")
    run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ac", "1", str(out)])


def pick_engine() -> str:
    want = os.environ.get("TTS_ENGINE", "auto").lower()
    if want in ("espeak", "google", "files"):
        return want
    if os.environ.get("GOOGLE_TTS_API_KEY") or os.environ.get("GOOGLE_TTS_VIA_PROXY") == "1":
        try:
            google_request("voices?languageCode=ms-MY")
            return "google"
        except Exception as e:  # noqa: BLE001
            print(f"google TTS not usable ({e}); falling back to espeak", file=sys.stderr)
    return "espeak"


# ───────────────────────── audio

def master_line(raw: Path, out: Path, shift: float = 1.0) -> float:
    """Trims the silence around the line, gives the voice a little body and room, resamples to 48 kHz.
    `shift` raises pitch and formants together (a different, younger-sounding speaker)."""
    rate = int(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", str(raw)],
                              capture_output=True, text=True, check=True).stdout.split()[0])
    pre = [f"asetrate={int(rate * shift)}", f"aresample={rate}"] if shift != 1.0 else []
    trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02"
    chain = ",".join(pre + [
        trim, "areverse", trim, "areverse",
        "highpass=f=75", "lowpass=f=10500",
        "equalizer=f=180:t=q:w=1.1:g=2.5", "equalizer=f=3200:t=q:w=1.4:g=1.5",
        "acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2",
        "aecho=0.85:0.6:24|41:0.10|0.06",
        f"aresample={SR}", "apad=pad_dur=0.06",
    ])
    run(["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af", chain, "-ac", "1", "-ar", str(SR), str(out)])
    return duration(out)


def duration(f: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def concat_scene(parts: list[tuple[Path, float]], lead: float, out: Path) -> None:
    """Lead silence, then each line followed by its gap."""
    with tempfile.TemporaryDirectory() as tmp:
        files = []
        def silence(sec: float) -> Path:
            p = Path(tmp) / f"sil{len(files)}.wav"
            run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{sec:.3f}", str(p)])
            return p
        files.append(silence(lead))
        for wav, gap in parts:
            files.append(wav)
            if gap > 0:
                files.append(silence(gap))
        lst = Path(tmp) / "list.txt"
        lst.write_text("".join(f"file '{f}'\n" for f in files))
        run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "pcm_s16le", str(out)])


# ───────────────────────── word timings

def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def similarity(a: str, b: str) -> float:
    from difflib import SequenceMatcher
    return SequenceMatcher(None, a, b).ratio() if a and b else 0.0


def align(script_words: list[str], heard: list[dict]) -> list[int | None]:
    """Needleman-Wunsch over fuzzy word similarity: for each script word, the index of the heard word it
    matches (or None)."""
    n, m = len(script_words), len(heard)
    a = [norm(w) for w in script_words]
    b = [norm(h["w"]) for h in heard]
    GAP = -0.4
    score = [[0.0] * (m + 1) for _ in range(n + 1)]
    back = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        score[i][0] = i * GAP
        back[i][0] = 1
    for j in range(1, m + 1):
        score[0][j] = j * GAP
        back[0][j] = 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            s = similarity(a[i - 1], b[j - 1])
            options = [(score[i - 1][j - 1] + (s * 2 - 0.8), 0), (score[i - 1][j] + GAP, 1), (score[i][j - 1] + GAP, 2)]
            score[i][j], back[i][j] = max(options)
    match: list[int | None] = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        d = back[i][j] if i > 0 and j > 0 else (1 if i > 0 else 2)
        if d == 0:
            if similarity(a[i - 1], b[j - 1]) >= 0.45:
                match[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif d == 1:
            i -= 1
        else:
            j -= 1
    return match


_whisper = None


def heard_words(wav: Path) -> list[dict] | None:
    global _whisper
    model_dir = os.environ.get("WHISPER_MODEL")
    if not model_dir:
        return None
    try:
        import numpy as np
        from faster_whisper import WhisperModel
    except ImportError:
        return None
    if _whisper is None:
        _whisper = WhisperModel(model_dir, device="cpu", compute_type="int8")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    segs, _ = _whisper.transcribe(audio, language="ms", word_timestamps=True, beam_size=5)
    return [{"w": w.word.strip(), "start": w.start, "end": w.end} for s in segs for w in (s.words or [])]


def time_words(words: list[dict], dur: float, heard: list[dict] | None) -> int:
    """Fills start/end (seconds, from the line's first sound) for every word. Returns how many were aligned."""
    n = len(words)
    starts: list[float | None] = [None] * n
    ends: list[float | None] = [None] * n
    aligned = 0
    if heard:
        for i, j in enumerate(align([w["w"] for w in words], heard)):
            if j is not None:
                starts[i] = max(0.0, min(dur, heard[j]["start"]))
                ends[i] = max(0.0, min(dur, heard[j]["end"]))
                aligned += 1
    weights = [syllables(w["w"]) for w in words]
    # keep only plausible anchors: each must start after the previous anchor by at least the time its
    # in-between words need (whisper sometimes glues two script words to one heard word)
    last = None
    for i in range(n):
        if starts[i] is None:
            continue
        if ends[i] - starts[i] < 0.05:
            starts[i] = ends[i] = None
            aligned -= 1
            continue
        floor = starts[last] + 0.07 * sum(weights[last:i]) if last is not None else 0.07 * sum(weights[:i])
        if starts[i] < floor:
            starts[i] = ends[i] = None
            aligned -= 1
            continue
        last = i
    # anchors at both ends of the line, then share each unaligned run by syllables
    i = 0
    while i < n:
        if starts[i] is not None:
            i += 1
            continue
        k = i
        while k < n and starts[k] is None:
            k += 1
        t0 = ends[i - 1] if i > 0 and ends[i - 1] is not None else 0.0
        t1 = starts[k] if k < n else dur
        if t1 < t0:
            t1 = t0
        total = sum(weights[i:k])
        if i > 0 and t1 - t0 < 0.08 * total:
            # no room left: the previous heard word swallowed these, so share its span by syllables
            t0 = starts[i - 1] + (ends[i - 1] - starts[i - 1]) * weights[i - 1] / (weights[i - 1] + total)
            ends[i - 1] = t0
        t = t0
        for q in range(i, k):
            span = (t1 - t0) * weights[q] / total
            starts[q], ends[q] = t, t + span
            t += span
        i = k
    for q in range(n):
        words[q]["start"] = round(starts[q], 3)
        words[q]["end"] = round(max(ends[q], starts[q] + 0.08), 3)
    # each word holds until the next one starts, so the highlight never blinks off mid-line
    for q in range(n - 1):
        words[q]["end"] = round(max(words[q]["end"], words[q + 1]["start"]), 3)
    return aligned


# ───────────────────────── main

def main() -> None:
    load_env()
    engine = pick_engine()
    synth = {"google": synth_google, "espeak": synth_espeak, "files": synth_files}[engine]
    lexicon = json.loads(LEXICON.read_text()).get(engine, {})
    script = json.loads(SCRIPT.read_text())
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    timeline = {"fps": FPS, "engine": engine, "scenes": []}
    total_aligned = total_words = 0
    with tempfile.TemporaryDirectory() as tmp:
        for scene in script["scenes"]:
            sid = scene["id"]
            parts = []
            lines = []
            t = scene["lead"]
            for li, line in enumerate(scene["lines"], 1):
                raw = Path(tmp) / f"{sid}_{li}.wav"
                _current["key"] = f"{sid}_{li:02d}"
                synth(spoken(line["text"], lexicon), line["speaker"], raw)
                wav = VOICE_DIR / f"{sid}_{li:02d}.wav"
                dur = master_line(raw, wav, VOICES.get(engine, {}).get(line["speaker"], {}).get("shift", 1.0))
                words = words_of(line["text"])
                total_aligned += time_words(words, dur, heard_words(wav))
                total_words += len(words)
                for w in words:
                    w["start"] = round(t + w["start"], 3)
                    w["end"] = round(t + w["end"], 3)
                lines.append({"speaker": line["speaker"], "text": plain(line["text"]), "start": round(t, 3),
                              "end": round(t + dur, 3), "words": words, "file": f"voice/{wav.name}"})
                parts.append((wav, line["gap"]))
                t += dur + line["gap"]
            scene_wav = VOICE_DIR / f"{sid}.wav"
            concat_scene(parts, scene["lead"], scene_wav)
            seconds = t + scene["tail"]
            timeline["scenes"].append({
                "id": sid, "title": scene["title"], "audio": f"voice/{sid}.wav",
                "seconds": round(seconds, 3), "frames": int(round(seconds * FPS)), "lines": lines,
            })
            print(f"{sid} {seconds:6.2f}s  {len(lines)} lines")
    start = 0
    for s in timeline["scenes"]:
        s["from"] = start
        start += s["frames"]
    timeline["frames"] = start
    TIMELINE.parent.mkdir(parents=True, exist_ok=True)
    TIMELINE.write_text(json.dumps(timeline, ensure_ascii=False, indent=1))
    print(f"engine={engine}  total {start / FPS:.2f}s  words aligned to the audio: {total_aligned}/{total_words}")


if __name__ == "__main__":
    main()
