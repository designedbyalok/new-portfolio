"""Cuts a few key presses out of a Mechvibes sound pack into one small WAV.

Keyboard sounds from Mechvibes (https://mechvibes.com), recorded by Hai Nguyen,
CC BY 4.0. Changes: mixed to mono, resampled to 32 kHz, trimmed and levelled.

First decode the pack:  ffmpeg -i sound.ogg -ac 1 -ar 32000 -f s16le sound.raw
Then run:               python3 scripts/make-key-sounds.py config.json sound.raw public/sounds/keys.wav
Prints the slice table used by public/keys.js.
"""
import array, json, math, sys, wave

RATE = 32000
DOWN = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyJ", "KeyK", "KeyL"]
BIG = ["Enter", "Backspace", "Space"]

config, raw, out = sys.argv[1:4]
defs = json.load(open(config))["definitions"]
pcm = array.array("h"); pcm.frombytes(open(raw, "rb").read())


def cut(key, part, peak_to):
    a, b = defs[key]["timing"][part]
    s = [v / 32768 for v in pcm[int(a / 1000 * RATE): int(b / 1000 * RATE)]]
    peak = max(map(abs, s)) or 1
    # Start right on the hit, so there's no delay after a tap.
    first = next(i for i, v in enumerate(s) if abs(v) > peak * 0.06)
    s = s[max(0, first - 16):]
    fade = min(len(s) // 3, int(RATE * 0.012))
    for i in range(fade):
        s[-1 - i] *= i / fade
    for i in range(min(16, len(s))):
        s[i] *= i / 16
    g = peak_to / peak
    return [v * g for v in s]


data, table = [], {"down": [], "up": [], "big": []}
for name, keys, part, level in (("down", DOWN, 0, 0.82), ("up", DOWN, 1, 0.45), ("big", BIG, 0, 0.95)):
    for key in keys:
        s = cut(key, part, level)
        table[name].append([round(len(data) / RATE, 4), round(len(s) / RATE, 4)])
        data += s + [0.0] * 64
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
w.writeframes(array.array("h", [int(max(-1, min(1, v)) * 32767) for v in data]).tobytes()); w.close()
print(json.dumps(table))
