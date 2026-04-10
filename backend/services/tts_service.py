import hashlib
import os
import asyncio
from typing import Optional

AUDIO_DIR = "audio_cache"
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICE = "en-IN-NeerjaNeural"   # Indian English neural voice — warm and natural
# Alternatives: "en-US-JennyNeural", "en-GB-SoniaNeural", "en-IN-PrabhatNeural"


async def _generate_audio(text: str, filepath: str) -> bool:
    try:
        import edge_tts
        communicate = edge_tts.Communicate(text, VOICE, rate="+5%", pitch="+0Hz")
        await communicate.save(filepath)
        return True
    except Exception as e:
        print(f"Edge TTS error: {e}")
        return False


def text_to_speech(text: str, category: str = "general") -> Optional[str]:
    try:
        text_hash = hashlib.md5(text.encode()).hexdigest()
        filename = f"{category}_{text_hash}.mp3"
        filepath = os.path.join(AUDIO_DIR, filename)

        if os.path.exists(filepath) and os.path.getsize(filepath) > 0:
            return f"/audio/{filename}"

        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                import concurrent.futures
                with concurrent.futures.ThreadPoolExecutor() as pool:
                    future = pool.submit(asyncio.run, _generate_audio(text, filepath))
                    success = future.result(timeout=30)
            else:
                success = loop.run_until_complete(_generate_audio(text, filepath))
        except RuntimeError:
            success = asyncio.run(_generate_audio(text, filepath))

        if success and os.path.exists(filepath) and os.path.getsize(filepath) > 0:
            return f"/audio/{filename}"

        return _gtts_fallback(text, category, filepath, filename)

    except Exception as e:
        print(f"TTS Error: {e}")
        return None


def _gtts_fallback(text: str, category: str, filepath: str, filename: str) -> Optional[str]:
    try:
        from gtts import gTTS
        tts = gTTS(text=text, lang="en", slow=False, tld="co.in")  # Indian English accent
        tts.save(filepath)
        return f"/audio/{filename}"
    except Exception as e:
        print(f"gTTS fallback error: {e}")
        return None
