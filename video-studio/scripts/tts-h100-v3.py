"""Cached Chinese TTS with service word boundaries, no API key required."""
import asyncio
import hashlib
import json
import os
import sys
from pathlib import Path
import edge_tts


async def main():
    lesson = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    output = Path(sys.argv[2])
    output.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(1)

    async def scene_audio(scene):
        settings = {"text": scene["narration"], "voice": lesson["voice"], "rate": lesson.get("rate", "+0%")}
        key = hashlib.sha256(json.dumps(settings, ensure_ascii=False).encode()).hexdigest()
        audio = output / f'{scene["id"]}.mp3'
        metadata = output / f'{scene["id"]}.json'
        if audio.exists() and metadata.exists() and json.loads(metadata.read_text(encoding="utf-8")).get("key") == key:
            print(f'TTS cached: {scene["id"]}', flush=True)
            return
        async with semaphore:
            for attempt in range(3):
                try:
                    words = []
                    temporary = audio.with_suffix(".partial.mp3")
                    communicate = edge_tts.Communicate(
                        **settings,
                        boundary="WordBoundary",
                        proxy=os.environ.get("H100_TTS_PROXY") or None,
                    )
                    with temporary.open("wb") as handle:
                        async for chunk in communicate.stream():
                            if chunk["type"] == "audio":
                                handle.write(chunk["data"])
                            elif chunk["type"] == "WordBoundary":
                                words.append({"text": chunk["text"], "startMs": chunk["offset"] / 10000, "endMs": (chunk["offset"] + chunk["duration"]) / 10000})
                    if not words or temporary.stat().st_size < 1000:
                        raise RuntimeError("Speech service returned empty audio or boundaries")
                    os.replace(temporary, audio)
                    metadata.write_text(json.dumps({"key": key, "words": words}, ensure_ascii=False, indent=2), encoding="utf-8")
                    print(f'TTS ready: {scene["id"]}', flush=True)
                    return
                except Exception as error:
                    if attempt == 2:
                        raise RuntimeError(f'TTS failed for {scene["id"]}: {error}') from error
                    await asyncio.sleep(1 + attempt)

    await asyncio.gather(*(scene_audio(scene) for scene in lesson["scenes"]))


if __name__ == "__main__":
    asyncio.run(main())
