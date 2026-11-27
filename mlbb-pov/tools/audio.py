"""Original music bed and sound effects for the MLBB POV video, synthesised from scratch (no samples, no
third-party audio). The music follows src/timeline.json: each scene gets its own mix of the same loop.

    python mlbb-pov/tools/audio.py        # needs numpy; writes public/audio/*.wav
"""

from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "audio"
SR = 48000
rng = np.random.default_rng(7)


def write(name: str, x: np.ndarray, peak: float = 0.89) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    m = np.max(np.abs(x)) or 1.0
    x = x / m * peak
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def t_(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def env(n: int, a: float, d: float, curve: float = 4.0) -> np.ndarray:
    """Attack (s), then exponential decay with time constant d (s)."""
    t = np.arange(n) / SR
    e = np.exp(-np.maximum(t - a, 0) / d)
    if a > 0:
        e = np.where(t < a, t / a, e)
    return e


def lowpass(x: np.ndarray, cutoff: float | np.ndarray) -> np.ndarray:
    """One-pole low-pass; cutoff may vary per sample."""
    c = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape[:1])
    a = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x)
    acc = np.zeros(x.shape[1:]) if x.ndim > 1 else 0.0
    for i in range(len(x)):
        acc = acc + a[i] * (x[i] - acc)
        y[i] = acc
    return y


def lowpass_fast(x: np.ndarray, cutoff: float) -> np.ndarray:
    """Static one-pole low-pass via a short FIR approximation (fast for long buffers)."""
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    k = int(min(4096, 8 / a))
    h = a * (1 - a) ** np.arange(k)
    if x.ndim == 1:
        return np.convolve(x, h)[: len(x)]
    return np.stack([np.convolve(x[:, c], h)[: len(x)] for c in range(x.shape[1])], axis=1)


def highpass_fast(x: np.ndarray, cutoff: float) -> np.ndarray:
    return x - lowpass_fast(x, cutoff)


def saw(f: float | np.ndarray, t: np.ndarray, phase: float = 0.0) -> np.ndarray:
    ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR + phase if np.ndim(f) else f * t + phase
    return 2 * (ph % 1) - 1


def note(n: int) -> float:
    """MIDI note to Hz."""
    return 440.0 * 2 ** ((n - 69) / 12)


def reverb(x: np.ndarray, mix: float = 0.2, length: float = 1.6) -> np.ndarray:
    """A small stereo hall: decaying noise impulse, convolved by FFT."""
    n = int(length * SR)
    ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / (length / 5))[:, None]
    ir = lowpass_fast(ir, 5000)
    ir /= np.sqrt(np.sum(ir ** 2, axis=0))
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.stack([np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir[:, c], size), size)[: len(x)] for c in range(2)], axis=1)
    return x * (1 - mix) + wet * mix * 0.6


# ───────────────────────── music

BPM = 86
BEAT = 60 / BPM
BAR = 4 * BEAT
# A minor: Am – F – C – G, two bars each (i – VI – III – VII); the s7 variant swaps G for Em (darker)
PROG = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
PROG_DARK = [[57, 60, 64], [53, 57, 60], [52, 55, 59], [50, 53, 57]]

# layer gains per scene: pad, bass, kick, snare, hat, pluck, drone
MIX = {
    "s1": dict(pad=0.8, bass=0.8, kick=0.7, snare=0.5, hat=0.35, pluck=0.35, drone=0.0),
    "s2": dict(pad=0.7, bass=0.9, kick=0.5, snare=0.0, hat=0.2, pluck=0.0, drone=0.7),
    "s3": dict(pad=0.7, bass=0.9, kick=0.9, snare=0.6, hat=0.55, pluck=0.7, drone=0.0),
    "s4": dict(pad=0.8, bass=0.8, kick=0.7, snare=0.5, hat=0.45, pluck=0.5, drone=0.0),
    "s5": dict(pad=0.9, bass=0.8, kick=0.6, snare=0.45, hat=0.3, pluck=0.3, drone=0.0),
    "s6": dict(pad=0.7, bass=0.9, kick=0.9, snare=0.6, hat=0.6, pluck=0.8, drone=0.0),
    "s7": dict(pad=0.9, bass=0.7, kick=0.0, snare=0.0, hat=0.15, pluck=0.2, drone=0.8),
    "s8": dict(pad=0.9, bass=0.4, kick=0.0, snare=0.0, hat=0.0, pluck=0.35, drone=0.2),
}


def music(timeline: dict) -> np.ndarray:
    fps = timeline["fps"]
    total = timeline["frames"] / fps + 0.5
    n = int(total * SR)
    t = np.arange(n) / SR

    # per-sample layer gains, crossfaded over 1.2 s at every scene change
    layers = list(MIX["s1"])
    gains = {k: np.zeros(n) for k in layers}
    for s in timeline["scenes"]:
        a = int(s["from"] / fps * SR)
        b = int((s["from"] + s["frames"]) / fps * SR) if s is not timeline["scenes"][-1] else n
        for k in layers:
            gains[k][a:b] = MIX[s["id"]][k]
    k = np.hanning(int(1.2 * SR))
    k /= k.sum()
    for name in layers:
        gains[name] = np.convolve(gains[name], k, mode="same")
    dark = np.zeros(n)
    for s in timeline["scenes"]:
        if s["id"] == "s7":
            dark[int(s["from"] / fps * SR): int((s["from"] + s["frames"]) / fps * SR)] = 1

    out = np.zeros((n, 2))

    # pad: detuned saws, slow filter breathing, chord per two bars
    pad = np.zeros((n, 2))
    bars = int(total / BAR) + 1
    for b in range(0, bars, 2):
        i0, i1 = int(b * BAR * SR), min(n, int((b + 2) * BAR * SR))
        if i0 >= n:
            break
        seg = t[i0:i1] - t[i0]
        chord = (PROG_DARK if dark[i0] else PROG)[(b // 2) % 4]
        voice = np.zeros((i1 - i0, 2))
        for nn in chord:
            for det, pan in ((-0.07, 0), (0.07, 1)):
                voice[:, pan] += saw(note(nn) * (1 + det / 100 * 12), seg, rng.random())
        fade = np.minimum(1, np.minimum(seg / 0.25, (seg[-1] - seg + 1e-3) / 0.25))
        pad[i0:i1] += voice * fade[:, None]
    cutoff = 900 + 500 * np.sin(2 * np.pi * t / (BAR * 4))
    pad = lowpass(lowpass(pad, cutoff), cutoff)
    out += pad * 0.10 * gains["pad"][:, None]

    # bass: root of each chord, eighth-note pulse with a soft envelope
    bass = np.zeros(n)
    eighth = BEAT / 2
    for i in range(int(total / eighth)):
        i0 = int(i * eighth * SR)
        if i0 >= n:
            break
        b = int(i * eighth / BAR)
        root = (PROG_DARK if dark[i0] else PROG)[(b // 2) % 4][0] - 24
        seg = t_(eighth * 0.95)[: n - i0]
        e = env(len(seg), 0.005, 0.18)
        bass[i0:i0 + len(seg)] += (np.sin(2 * np.pi * note(root) * seg) + 0.3 * np.sin(4 * np.pi * note(root) * seg)) * e * (1.0 if i % 2 == 0 else 0.6)
    out += (lowpass_fast(bass, 400) * 0.35 * gains["bass"])[:, None]

    # drums: lo-fi kick on 1 and 3, rim/snare on 2 and 4, swung hats
    kick = t_(0.4)
    kick_s = np.sin(2 * np.pi * (50 * kick + 60 * (1 - np.exp(-kick * 30)) / 30)) * env(len(kick), 0.002, 0.12)
    sn = t_(0.25)
    snare_s = highpass_fast(rng.standard_normal(len(sn)), 1500) * env(len(sn), 0.001, 0.06) * 0.6 + np.sin(2 * np.pi * 190 * sn) * env(len(sn), 0.001, 0.04) * 0.5
    hh = t_(0.06)
    hat_s = highpass_fast(rng.standard_normal(len(hh)), 7000) * env(len(hh), 0.001, 0.015)
    for i in range(int(total / BEAT)):
        i0 = int(i * BEAT * SR)
        if i0 >= n:
            break
        def put(sample: np.ndarray, at: int, g: np.ndarray, amp: float, pan: float = 0.5) -> None:
            m = min(len(sample), n - at)
            if m <= 0:
                return
            out[at:at + m, 0] += sample[:m] * g[at:at + m] * amp * (1 - pan) * 2 * 0.5
            out[at:at + m, 1] += sample[:m] * g[at:at + m] * amp * pan * 2 * 0.5
        if i % 2 == 0:
            put(kick_s, i0, gains["kick"], 0.55)
        if i % 4 == 2 and (i // 4) % 2 == 1:
            put(kick_s, i0 + int(BEAT * 0.5 * SR), gains["kick"], 0.35)
        if i % 2 == 1:
            put(snare_s, i0, gains["snare"], 0.32, 0.45)
        put(hat_s, i0, gains["hat"], 0.16, 0.65)
        put(hat_s, i0 + int(BEAT * 0.58 * SR), gains["hat"], 0.1, 0.35)

    # pluck: sparse arpeggio of the chord, an octave up
    pl = np.zeros((n, 2))
    sixteenth = BEAT / 4
    pattern = [0, None, 2, None, 1, None, None, 2, 0, None, 2, None, 1, 2, None, None]
    for i in range(int(total / sixteenth)):
        p = pattern[i % 16]
        if p is None:
            continue
        i0 = int(i * sixteenth * SR)
        if i0 >= n:
            break
        b = int(i * sixteenth / BAR)
        nn = (PROG_DARK if dark[i0] else PROG)[(b // 2) % 4][p] + 12
        seg = t_(0.5)[: n - i0]
        tone = (np.sign(np.sin(2 * np.pi * note(nn) * seg)) * 0.3 + np.sin(2 * np.pi * note(nn) * seg)) * env(len(seg), 0.002, 0.11)
        pan = 0.3 + 0.4 * ((i // 2) % 2)
        pl[i0:i0 + len(seg), 0] += tone * (1 - pan)
        pl[i0:i0 + len(seg), 1] += tone * pan
    pl = lowpass_fast(pl, 3200)
    out += pl * 0.09 * gains["pluck"][:, None]

    # drone: low A with slow beating, for the uneasy scenes
    drone = (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 55.4 * t) + 0.4 * saw(110, t)) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 6))
    out += (lowpass_fast(drone, 300) * 0.12 * gains["drone"])[:, None]

    out = reverb(out, mix=0.22, length=1.8)
    # fade in, and out with the last scene
    fade_in = np.minimum(1, t / 1.5)
    end = timeline["frames"] / fps
    fade_out = np.clip((end - t) / 5.0, 0, 1)
    return out * (fade_in * fade_out)[:, None]


# ───────────────────────── sound effects

def sfx() -> dict[str, np.ndarray]:
    fx = {}
    # a fingertip on glass: a tiny filtered click and a soft body thump
    s = t_(0.06)
    fx["tap"] = highpass_fast(rng.standard_normal(len(s)), 2500) * env(len(s), 0.0005, 0.006) * 0.8 + np.sin(2 * np.pi * 180 * s) * env(len(s), 0.001, 0.012) * 0.5
    # victory: bright major arpeggio and a shimmer
    s = t_(1.8)
    v = np.zeros(len(s))
    for i, nn in enumerate([69, 73, 76, 81, 85]):
        a = int(i * 0.07 * SR)
        seg = s[: len(s) - a]
        v[a:] += (np.sin(2 * np.pi * note(nn) * seg) + 0.4 * np.sin(4 * np.pi * note(nn) * seg)) * env(len(seg), 0.004, 0.45)
    v += highpass_fast(rng.standard_normal(len(s)), 6000) * env(len(s), 0.3, 0.4) * 0.15
    fx["victory"] = reverb(v, 0.3, 1.5)
    # defeat: a falling minor stab and a low boom
    s = t_(1.6)
    d = np.zeros(len(s))
    for nn in [57, 60, 64]:
        f = note(nn) * np.exp(-s * 0.35)
        d += saw(f, s) * env(len(s), 0.005, 0.5)
    d = lowpass_fast(d, 1600) + np.sin(2 * np.pi * 45 * s) * env(len(s), 0.005, 0.35) * 1.4
    fx["defeat"] = reverb(d, 0.3, 1.5)
    # rank up: rising sweep into a two-note chime
    s = t_(1.3)
    sweep = np.sin(2 * np.pi * np.cumsum(300 + 1500 * (s / s[-1]) ** 2) / SR) * np.clip(s / 0.5, 0, 1) * (s < 0.55)
    chime = np.zeros(len(s))
    for at, nn in ((0.55, 88), (0.68, 93)):
        a = int(at * SR)
        seg = s[: len(s) - a]
        chime[a:] += (np.sin(2 * np.pi * note(nn) * seg) + 0.3 * np.sin(2 * np.pi * note(nn) * 2.76 * seg)) * env(len(seg), 0.002, 0.35)
    fx["rankup"] = reverb(sweep * 0.35 + chime, 0.25, 1.2)
    # new account: whoosh and a digital two-blip confirm
    s = t_(1.0)
    whoosh = lowpass(rng.standard_normal(len(s)), 300 + 5000 * np.sin(np.pi * s / s[-1]) ** 2) * np.sin(np.pi * np.clip(s / 0.55, 0, 1)) ** 2
    blip = np.zeros(len(s))
    for at, f in ((0.5, 1320), (0.6, 1760)):
        a = int(at * SR)
        seg = s[: len(s) - a]
        blip[a:] += np.sign(np.sin(2 * np.pi * f * seg)) * env(len(seg), 0.001, 0.05) * 0.4
    fx["account"] = reverb(whoosh * 0.8 + lowpass_fast(blip, 5000), 0.2, 1.0)
    # calendar page flip
    s = t_(0.28)
    fx["flip"] = lowpass(highpass_fast(rng.standard_normal(len(s)), 800), 2500 + 3000 * (1 - s / s[-1])) * np.sin(np.pi * s / s[-1]) ** 1.5 * (1 + 0.6 * np.sin(2 * np.pi * 38 * s))
    # speech bubble pop
    s = t_(0.14)
    fx["pop"] = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-s * 25) + 250) / SR) * env(len(s), 0.001, 0.035)
    # notification ping
    s = t_(0.6)
    ping = np.zeros(len(s))
    for at, nn in ((0, 84), (0.09, 91)):
        a = int(at * SR)
        seg = s[: len(s) - a]
        ping[a:] += np.sin(2 * np.pi * note(nn) * seg) * env(len(seg), 0.002, 0.12)
    fx["ping"] = reverb(ping, 0.2, 0.8)
    # whoosh for scene changes
    s = t_(0.7)
    fx["whoosh"] = lowpass(rng.standard_normal(len(s)), 200 + 3500 * np.sin(np.pi * s / s[-1]) ** 3) * np.sin(np.pi * s / s[-1]) ** 2
    # glitch: stuttered square bursts
    s = t_(0.45)
    g = np.zeros(len(s))
    for i in range(9):
        a = int(i * 0.05 * SR)
        seg = s[: int(0.03 * SR)]
        f = rng.choice([220, 330, 660, 990, 1500])
        g[a:a + len(seg)] += np.sign(np.sin(2 * np.pi * f * seg)) * 0.5
    fx["glitch"] = lowpass_fast(g + highpass_fast(rng.standard_normal(len(s)), 3000) * 0.15, 6000) * env(len(s), 0.001, 0.3)
    # hero lock-in: a thunk and a bright ding
    s = t_(0.9)
    lock = np.sin(2 * np.pi * 90 * s) * env(len(s), 0.001, 0.06) * 1.2 + (np.sin(2 * np.pi * note(93) * s) + 0.3 * np.sin(2 * np.pi * note(100) * s)) * env(len(s), 0.002, 0.25) * 0.6
    fx["lock"] = reverb(lock, 0.25, 1.0)
    # tick for the rank wheel
    s = t_(0.05)
    fx["tick"] = np.sin(2 * np.pi * 2200 * s) * env(len(s), 0.0005, 0.008)
    # soft sub impact for the final line
    s = t_(2.2)
    fx["impact"] = reverb(np.sin(2 * np.pi * (38 + 40 * np.exp(-s * 8)) * s) * env(len(s), 0.003, 0.5) + lowpass_fast(rng.standard_normal(len(s)), 900) * env(len(s), 0.001, 0.15) * 0.4, 0.35, 2.0)
    # headphones on: a muffled click and a short low thud
    s = t_(0.25)
    fx["muffle"] = lowpass_fast(rng.standard_normal(len(s)), 600) * env(len(s), 0.001, 0.02) + np.sin(2 * np.pi * 120 * s) * env(len(s), 0.001, 0.05) * 0.6
    return fx


def main() -> None:
    timeline = json.loads((ROOT / "src" / "timeline.json").read_text())
    for name, x in sfx().items():
        write(name, x, 0.8)
    write("music", music(timeline), 0.8)
    print("audio:", sorted(p.name for p in OUT.glob("*.wav")))


if __name__ == "__main__":
    main()
