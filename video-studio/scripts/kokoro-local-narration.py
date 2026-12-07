"""Synthesize each caption clause locally and record exact clause boundaries."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
import numpy as np
import soundfile as sf
import torch
from kokoro import KModel, KPipeline
from misaki.espeak import EspeakG2P

root = Path(__file__).resolve().parents[1]
lesson = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
output = Path(sys.argv[2])
model_dir = root / 'models' / 'kokoro-82m'
ffmpeg = root / 'node_modules' / '@remotion' / 'compositor-win32-x64-msvc' / 'ffmpeg.exe'
voice_name = os.environ.get('KOKORO_VOICE', 'zm_yunjian')
voice = str(model_dir / 'voices' / (voice_name + '.pt'))
torch.set_num_threads(min(6, torch.get_num_threads()))
model = KModel(repo_id='hexgrad/Kokoro-82M', config=str(model_dir / 'config.json'), model=str(model_dir / 'kokoro-v1_0.pth')).to('cpu').eval()
pipeline = KPipeline(lang_code='z', repo_id='hexgrad/Kokoro-82M', model=model)
english = EspeakG2P('en-us')
names = {'GPU': 'G P U', 'HBM': 'H B M', 'SM': 'S M', 'SXM': 'S X M', 'GB': 'G B', 'PCIe': 'P C I E', 'NVLink': 'N V Link', 'CUDA': 'CUDA', 'L': 'L', 'H': 'H'}

def phonemes(text):
    # Render technology names with English phonemes rather than passing Latin
    # spelling through the Mandarin frontend as if it were IPA.
    pieces = re.split(r'([A-Za-z]+(?:\s+Core)?)', text)
    values = []
    for piece in pieces:
        if not piece.strip():
            continue
        if re.fullmatch(r'[A-Za-z]+(?:\s+Core)?', piece):
            values.append(english(names.get(piece, piece))[0])
        else:
            values.append(pipeline.g2p(piece)[0])
    return ' '.join(values).strip()

output.mkdir(parents=True, exist_ok=True)
for scene in lesson['scenes']:
    started = time.monotonic()
    pieces = re.findall(r'[^，。！？；：]+[，。！？；：]?', scene['narration'])
    samples = []
    boundaries = []
    position = 0
    for piece in pieces:
        ps = phonemes(piece)
        if not ps:
            raise RuntimeError(f'Empty phonemes for {scene["id"]}: {piece}')
        results = list(pipeline.generate_from_tokens(ps, voice=voice, speed=1.3))
        chunks = [r.audio.numpy() for r in results if r.audio is not None]
        if not chunks:
            raise RuntimeError(f'No audio for {scene["id"]}: {piece}')
        audio = np.concatenate(chunks).astype(np.float32)
        # Kokoro can prepend/append ~1s of silence to each independent clause.
        # Keep conservative margins so quiet starts and word tails are retained.
        active = np.flatnonzero(np.abs(audio) > 0.001)
        if active.size:
            start = max(0, int(active[0]) - 2400)
            end = min(len(audio), int(active[-1]) + 3600)
            audio = audio[start:end]
        samples.append(audio)
        boundaries.append({'text': piece, 'startMs': position / 24, 'endMs': (position + len(audio)) / 24})
        position += len(audio)
        pause = np.zeros(int(24000 * (0.16 if piece[-1] in '。！？' else 0.07)), dtype=np.float32)
        samples.append(pause)
        position += len(pause)
    wav = output / (scene['id'] + '.wav')
    temp_mp3 = output / (scene['id'] + '.partial.mp3')
    sf.write(wav, np.concatenate(samples), 24000)
    subprocess.run([str(ffmpeg), '-v', 'error', '-y', '-i', str(wav), '-codec:a', 'libmp3lame', '-q:a', '3', str(temp_mp3)], check=True)
    os.replace(temp_mp3, output / (scene['id'] + '.mp3'))
    (output / (scene['id'] + '.json')).write_text(json.dumps({'key':'kokoro-local-clause-v1', 'alignment':'generated clause boundaries', 'words':boundaries}, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"{scene['id']}: {position/24000:.1f}s audio, {len(pieces)} clauses; inference {time.monotonic()-started:.1f}s", flush=True)
