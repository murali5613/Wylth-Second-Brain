#!/usr/bin/env python3
"""Generate src/captions.json and src/scene-timings.json from the voiceover.

Uses vosk with word-level timestamps. Timings come from the audio only —
this script never guesses: if no speech is detected, or a script line cannot
be aligned to the transcription, it exits with an error.

Usage (from the project root):
  .tools/venv/bin/python scripts/make_captions.py [--audio public/audio/voiceover.wav]
"""

import argparse
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave

from vosk import KaldiRecognizer, Model, SetLogLevel

# Spoken lines exactly as they appear in reel-script-v1.md (voiceover column).
SCRIPT_LINES = {
    "hook": "MFDs, too many tabs? Run it all from one login.",
    "problem": (
        "Paper forms here. Spreadsheets there. Holdings split across platforms. "
        "And reports going out one by one."
    ),
    "shift": (
        "With Wylth, your clients, transactions, research, reports and compliance "
        "sit in one place. Outside holdings come into one view. "
        "And Client Pulse flags who may redeem or invest less."
    ),
    "result": (
        "So you know whom to call. Your investors get an app with your own name "
        "and logo. Less tab-switching. More real conversations."
    ),
    "cta": "See how it works for you at wylth dot com.",
}

MIN_WORDS = 4
MAX_WORDS = 6
TARGET_WORDS = 5


def norm(tok: str) -> str:
    return re.sub(r"[^a-z0-9]", "", tok.lower())


def load_words(audio: str, model_dir: str) -> list:
    """Return [(word, start_s, end_s), ...] from the audio. Raises on silence."""
    # vosk wants 16 kHz mono pcm; resample with ffmpeg so any input works.
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = tmp.name
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", audio, "-ar", "16000", "-ac", "1",
         "-c:a", "pcm_s16le", tmp_path],
        check=True,
    )
    model = Model(model_dir)
    rec = KaldiRecognizer(model, 16000)
    rec.SetWords(True)
    words = []
    with wave.open(tmp_path, "rb") as wf:
        while True:
            data = wf.readframes(4000)
            if not data:
                break
            if rec.AcceptWaveform(data):
                for w in json.loads(rec.Result()).get("result", []):
                    words.append((w["word"], w["start"], w["end"]))
    for w in json.loads(rec.FinalResult()).get("result", []):
        words.append((w["word"], w["start"], w["end"]))
    os.unlink(tmp_path)
    return words


def group_captions(words: list) -> list:
    """Group 4-6 words per caption, closing groups at sentence ends."""
    groups = []
    cur = []
    for word in words:
        cur.append(word)
        ends_sentence = re.search(r"[.?!]$", word[0].strip())
        if len(cur) >= TARGET_WORDS or (len(cur) >= MIN_WORDS and ends_sentence):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    # A dangling tail of < MIN_WORDS pulls words back from the previous group.
    while len(groups) >= 2 and len(groups[-1]) < MIN_WORDS:
        if len(groups[-2]) <= MIN_WORDS:
            break
        groups[-1].insert(0, groups[-2].pop())
    return groups


def align_line(words: list, line: str) -> tuple:
    """Find (start, end) of a script line in the transcription. Raises if absent."""
    tokens = [norm(t) for t in line.split() if norm(t)]
    heard = [norm(w[0]) for w in words]
    best = (-1, 0.0)
    for i in range(0, len(words) - len(tokens) + 1):
        ratio = difflib.SequenceMatcher(None, tokens, heard[i:i + len(tokens)]).ratio()
        if ratio > best[1]:
            best = (i, ratio)
    i, ratio = best
    if ratio < 0.7:
        raise SystemExit(
            f"ERROR: script line not found in transcription (best match "
            f"{ratio:.2f}): {line!r}"
        )
    start = words[i][1]
    end = words[min(i + len(tokens) - 1, len(words) - 1)][2]
    return start, end


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", default="public/audio/voiceover.wav")
    ap.add_argument("--model", default=".tools/models/model-en")
    ap.add_argument("--captions", default="src/captions.json")
    ap.add_argument("--timings", default="src/scene-timings.json")
    args = ap.parse_args()
    SetLogLevel(-1)

    words = load_words(args.audio, args.model)
    if len(words) < 5:
        raise SystemExit(
            f"ERROR: no speech detected in {args.audio} "
            f"({len(words)} words). The file is silent or mislabeled — "
            f"timings will NOT be guessed."
        )

    captions = [
        {
            "text": " ".join(w[0] for w in g),
            "start": round(g[0][1], 3),
            "end": round(g[-1][2], 3),
        }
        for g in group_captions(words)
    ]
    timings = {
        name: {
            "start": round(align_line(words, line)[0], 3),
            "end": round(align_line(words, line)[1], 3),
        }
        for name, line in SCRIPT_LINES.items()
    }

    with open(args.captions, "w") as f:
        json.dump(captions, f, indent=2)
        f.write("\n")
    with open(args.timings, "w") as f:
        json.dump(timings, f, indent=2)
        f.write("\n")

    print(f"{len(words)} words -> {len(captions)} captions")
    for name, t in timings.items():
        print(f"  {name:8s} {t['start']:6.2f} - {t['end']:6.2f}")


if __name__ == "__main__":
    main()