# Records each line as one MP3, and works out when each of its words starts, for lighting them up:
#   python record.py <model-dir> <lines.json> <out-dir>
# lines.json is a list of { key, text, voice, speed, lit, how }; lit: false is for lines whose words never light up, and
# how says them livelier: lift or excited (lively.py). Writes <key>.mp3 and adds to words.json: { key: { ms, starts:
# [ms] } }, one start for each word as written (split at spaces).
# The word times are Kokoro's own: how long it gave each sound, which it doesn't normally hand back. From
# sound-box-crosswords' kokoro_core.py.
import json
import os
import re
import sys

import lameenc
import numpy as np
import onnx
import onnxruntime as rt
from kokoro_onnx import Kokoro
from onnx import TensorProto, helper

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # kokoro.sh runs this with -I
from lively import Lively  # noqa: E402

SR = 24000


def session(path):
    """The Kokoro model with its per-token durations exposed as a second output."""
    m = onnx.load(path)
    m.graph.output.append(helper.make_tensor_value_info("/encoder/Clip_output_0", TensorProto.FLOAT, None))
    return rt.InferenceSession(m.SerializeToString(), providers=["CPUExecutionProvider"])


def mp3(audio):
    enc = lameenc.Encoder()
    enc.set_bit_rate(64)
    enc.set_in_sample_rate(SR)
    enc.set_channels(1)
    enc.set_quality(2)
    return bytes(enc.encode((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes()) + enc.flush())


# Little words espeak runs together, as people do, and where the second one starts. These are all of them in the game's
# sentences. Saying them apart instead sounds stilted, and turns "a" into "ay".
JOINED = {
    ("for", "the"): r"fɚ(ð[əɪi])", ("for", "a"): r"fɚ(ɹə)", ("in", "the"): r"ɪn(ð[əɪi])", ("with", "the"): r"wɪð(ð[əɪi])",
    ("do", "not"): r"duː(n.*t)", ("not", "a"): r"n[ˈˌ]?ɑːɾ(ə)",
    ("from", "the"): r"fɹʌm(ð[əɪi])",
    ("i", "shall"): r"aɪ(ʃ[ˈˌ]?al)",                     # the cat's, who is British
}


def word_places(ps, text):
    """Where each written word starts in the line's sounds `ps`."""
    words, places, at, i = text.split(), [], 0, 0
    for chunk in ps.split(" "):
        places.append(at)
        pair = tuple(re.sub(r"[^a-z]", "", w.lower()) for w in words[i:i + 2])
        m = re.match(JOINED[pair], chunk) if pair in JOINED else None
        if m:
            places.append(at + m.start(1))
        i += 2 if m else 1
        at += len(chunk) + 1
    if i != len(words):
        raise SystemExit(f"can't match the sounds of {text!r} to its words: {ps}")
    return places


def ends(audio):
    """Where the sound starts and stops, with 50 ms kept at each end."""
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    return max(0, loud[0] - SR // 20), min(len(audio), loud[-1] + SR // 20)


def record(kokoro, run, text, voice, speed, lit=True):
    tok = kokoro.tokenizer
    ps = tok.phonemize(text, "en-gb" if voice[0] == "b" else "en-us")  # the b voices are British
    toks = tok.tokenize(ps)
    audio, dur = run.run(None, {"tokens": [[0, *toks, 0]], "style": kokoro.voices[voice][len(toks)], "speed": np.array([speed], np.float32)})
    audio, dur = np.asarray(audio).reshape(-1), dur.reshape(-1)
    per = len(audio) / dur.sum()                        # samples for each step of the durations
    starts = [int(dur[:1 + len(tok.tokenize(ps[:p]))].sum() * per) for p in (word_places(ps, text) if lit else [])]
    a, b = ends(audio)
    return audio[a:b], [max(0, round((s - a) * 1000 / SR)) for s in starts]


def save(path, times):
    with open(path + ".new", "w") as f:
        json.dump(times, f)
    os.replace(path + ".new", path)


def main():
    model_dir, lines, out = sys.argv[1:4]
    path, words = os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(out, "words.json")
    kokoro, run = Kokoro(path, os.path.join(model_dir, "voices-v1.0.bin")), session(path)
    items, times = json.load(open(lines)), json.load(open(words)) if os.path.exists(words) else {}
    lively = Lively(kokoro, path) if any(it.get("how") for it in items) else None
    for n, it in enumerate(items, 1):
        if it.get("how"):
            audio, starts = getattr(lively, it["how"])(it["text"], it["voice"], it["speed"]), []
            a, b = ends(audio)
            audio = audio[a:b]
        else:
            audio, starts = record(kokoro, run, it["text"], it["voice"], it["speed"], it.get("lit", True))
        with open(os.path.join(out, it["key"] + ".mp3"), "wb") as f:
            f.write(mp3(audio))
        times[it["key"]] = {"ms": round(len(audio) * 1000 / SR), "starts": starts}
        if n % 50 == 0 or n == len(items):              # saved along the way, so a stopped run can carry on
            save(words, times)
            print(f"recorded {n}/{len(items)}", flush=True)


if __name__ == "__main__":
    main()
