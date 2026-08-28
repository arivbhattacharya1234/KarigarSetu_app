"""
Voice note -> transcribed text -> (optionally) translated to English for the LLM prompt.

MVP: stub that returns a placeholder transcript when no ASR backend is configured, so the
rest of the pipeline (listing generation) always has *something* to work with offline.

To go real (Phase 2 in the brief): plug in an Indic ASR model, e.g. AI4Bharat's IndicWhisper
or Whisper fine-tuned on Indian languages, served from its own small container, called here
over HTTP. Keep this function's signature the same.
"""
import httpx
import os

ASR_SERVICE_URL = os.environ.get("ASR_SERVICE_URL")  # unset in MVP -> falls back to stub


async def transcribe(voice_note_url: str, language: str) -> str:
    if not voice_note_url:
        return ""

    if ASR_SERVICE_URL:
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                resp = await client.post(
                    f"{ASR_SERVICE_URL}/transcribe",
                    json={"audio_url": voice_note_url, "language": language},
                )
                resp.raise_for_status()
                return resp.json().get("text", "")
        except Exception:
            pass  # fall through to stub -- offline-first: never block the flow on ASR failure

    return "[voice note recorded -- artisan described the piece, its materials, and how it's made]"
