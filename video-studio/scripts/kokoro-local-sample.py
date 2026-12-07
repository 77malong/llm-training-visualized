"""Generate local Mandarin voice samples; model files must already be present."""
from pathlib import Path
import time
import soundfile as sf
import torch
from kokoro import KModel, KPipeline

root = Path(__file__).resolve().parents[1]
model_dir = root / 'models' / 'kokoro-82m'
out = root / 'out' / 'E02' / 'h100-local-tts-samples'
out.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(min(6, torch.get_num_threads()))
model = KModel(repo_id='hexgrad/Kokoro-82M', config=str(model_dir / 'config.json'), model=str(model_dir / 'kokoro-v1_0.pth')).to('cpu').eval()
pipeline = KPipeline(lang_code='z', repo_id='hexgrad/Kokoro-82M', model=model)
text = '训练大模型时，显卡既要保存数据，也要用这些数据做计算。显存里放着输入和参数。'
for voice in ('zm_yunjian', 'zf_xiaobei'):
    started = time.monotonic()
    voice_file = str(model_dir / 'voices' / (voice + '.pt'))
    chunks = [result.audio.numpy() for result in pipeline(text, voice=voice_file, speed=1.1) if result.audio is not None]
    if not chunks:
        raise RuntimeError(f'No speech produced for {voice}')
    import numpy as np
    audio = np.concatenate(chunks)
    sf.write(out / (voice + '.wav'), audio, 24000)
    print(f'{voice}: {len(audio)/24000:.2f}s audio; inference {time.monotonic()-started:.2f}s', flush=True)
