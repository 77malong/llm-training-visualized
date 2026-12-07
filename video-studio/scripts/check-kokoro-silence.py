from pathlib import Path
import json
import numpy as np
import soundfile as sf

folder = Path(__file__).resolve().parents[1] / 'public/generated/E02-H100-Lesson-v6'
for ident in ('intro', 'hbm', 'flow'):
    audio, rate = sf.read(folder / (ident + '.wav'))
    pieces = json.loads((folder / (ident + '.json')).read_text(encoding='utf8'))['words']
    excess = {threshold: 0.0 for threshold in (0.001, 0.003, 0.008)}
    for part in pieces:
        clip = audio[int(part['startMs'] * rate / 1000):int(part['endMs'] * rate / 1000)]
        for threshold in excess:
            active = np.flatnonzero(np.abs(clip) > threshold)
            if active.size:
                excess[threshold] += (active[0] + len(clip)-1-active[-1]) / rate
    print(ident, 'duration', round(len(audio)/rate, 1), 'quiet by threshold', {k:round(v,1) for k,v in excess.items()}, 'clauses', len(pieces))
