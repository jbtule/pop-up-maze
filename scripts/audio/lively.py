# Says a line livelier, for what the game says that isn't a clue. From sound-box-crosswords' lively.py, picked there by ear:
#   lift     Kokoro's trained spelling (brighter than its own), with the pitch higher, its range wider, and the end lifted
#   excited  the line after an excited lead-in and before a long tail, then cut out
# The model runs with its pitch (F0) and energy handed out, or taken as inputs in place of the parts that make them.
# The same text always makes the same clip.
import re

import numpy as np
import onnx
import onnxruntime as rt
import phonemizer
from onnx import TensorProto, helper

SR = 24000
DUR, F0, NN = "/encoder/Clip_output_0", "/encoder/Reshape_output_0", "/encoder/Reshape_1_output_0"
HIGHER, WIDER, LIFT, LIFT_FRAMES = 1.12, 1.45, 1.2, 12  # a frame is 12.5 ms
EXCITED = "Wow, look at that!"
TAIL = ("and then we keep on going for a little while longer, just like before, "
        "and on and on we go, all the way to the end.")
# espeak's symbols -> the ones Kokoro was trained on
E2M = sorted({
    'ʔˌn̩': 'ʔn', 'ʔn̩': 'ʔn', 'a^ɪ': 'I', 'a^ʊ': 'W', 'd^ʒ': 'ʤ', 'e^ɪ': 'A', 'e': 'A', 't^ʃ': 'ʧ',
    'ɔ^ɪ': 'Y', 'ə^l': 'ᵊl', 'ʲo': 'jo', 'ʲə': 'jə', 'ʲ': '', 'ɚ': 'əɹ', 'r': 'ɹ', 'x': 'k', 'ç': 'k',
    'ɐ': 'ə', 'ɬ': 'l', '̃': '',
}.items(), key=lambda kv: -len(kv[0]))
_espeak = None


def phonemes(text):
    global _espeak
    if _espeak is None:  # after Kokoro(), which points phonemizer at its bundled espeak-ng
        _espeak = phonemizer.backend.EspeakBackend(language="en-us", preserve_punctuation=True, with_stress=True, tie="^")
    ps = _espeak.phonemize([text])[0].strip()
    for o, n in E2M:
        ps = ps.replace(o, n)
    ps = re.sub(r'(\S)̩', r'ᵊ\1', ps).replace(chr(809), '')
    ps = ps.replace('o^ʊ', 'O').replace('ɜːɹ', 'ɜɹ').replace('ɜː', 'ɜɹ').replace('ɪə', 'iə').replace('ː', '')
    return ps.replace('o', 'ɔ').replace('ɾ', 'T').replace('ʔ', 't').replace('^', '')


class Lively:
    def __init__(self, kokoro, model_path):
        self.kokoro, self.path = kokoro, model_path
        self.probe, self.with_f0 = self._session([], [DUR, F0, NN]), self._session([F0, NN], [])

    def _session(self, remove, add_out):
        m = onnx.load(self.path)
        for name in add_out:
            m.graph.output.append(helper.make_tensor_value_info(name, TensorProto.FLOAT, None))
        for name in remove:
            m.graph.node.remove(next(n for n in m.graph.node if name in n.output))
            m.graph.input.append(helper.make_tensor_value_info(name, TensorProto.FLOAT, None))
        return rt.InferenceSession(m.SerializeToString(), providers=["CPUExecutionProvider"])

    def _run(self, sess, toks, voice, speed, extra=None):
        return sess.run(None, {"tokens": [[0, *toks, 0]], "style": self.kokoro.voices[voice][len(toks)], "speed": np.array([speed], np.float32), **(extra or {})})

    def lift(self, text, voice, speed):
        toks = self.kokoro.tokenizer.tokenize(phonemes(text))
        _, _, f0, nn = self._run(self.probe, toks, voice, speed)
        f0 = f0.copy()
        voiced = f0 > 50
        if voiced.any():
            mu = f0[voiced].mean()
            f0[voiced] = mu * HIGHER + (f0[voiced] - mu) * WIDER
            end = np.where(voiced.reshape(-1))[0][-LIFT_FRAMES:]
            f0.reshape(-1)[end] *= np.linspace(1, LIFT, len(end))
        return self._run(self.with_f0, toks, voice, speed, {F0: f0.astype(np.float32), NN: nn})[0].reshape(-1)

    def excited(self, text, voice, speed):
        tok = self.kokoro.tokenizer.tokenize
        pre, ps = phonemes(EXCITED) + " ", phonemes(text)
        audio, dur, _, _ = self._run(self.probe, tok(pre + ps + ". " + phonemes(TAIL)), voice, speed)
        audio, dur = audio.reshape(-1), dur.reshape(-1)
        per = len(audio) / dur.sum()                    # samples for each step of the durations
        i0, i1 = 1 + len(tok(pre)), 1 + len(tok(pre + ps))
        a = audio[max(0, int(dur[:i0].sum() * per) - 60 * SR // 1000): int(dur[:i1].sum() * per) + 40 * SR // 1000].copy()
        n, o = 10 * SR // 1000, 40 * SR // 1000
        a[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
        a[-o:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, o))
        return a
