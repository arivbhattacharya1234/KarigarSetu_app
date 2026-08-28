from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx

from .cv_classifier import classify_image
from .voice_transcribe import transcribe
from .listing_generator import generate_listing

app = FastAPI(title="Karigar Setu - AI Cataloguing Service")


class CatalogueRequest(BaseModel):
    photoUrls: list[str]
    voiceNoteUrl: str | None = None
    language: str = "hi"


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-cataloguing"}


@app.post("/catalogue")
async def catalogue(req: CatalogueRequest):
    """
    Full pipeline: photo(s) -> CV category/material detection
                 + voice note -> transcript
                 -> LLM/template listing draft with price suggestion.
    This is the single call the backend-api makes right after product capture.
    """
    if not req.photoUrls:
        raise HTTPException(400, "at least one photoUrl required")

    # 1. Fetch + classify the first photo (MVP: first photo drives the category)
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            img_resp = await client.get(req.photoUrls[0])
            img_resp.raise_for_status()
            image_bytes = img_resp.content
        cv_result = classify_image(image_bytes)
    except Exception:
        # Offline-first: if we can't fetch/classify the photo, still return a usable draft
        cv_result = {"category": "handmade_craft", "materials": ["natural materials"], "confidence": 0.0}

    # 2. Transcribe voice note (if any)
    transcript = await transcribe(req.voiceNoteUrl, req.language)

    # 3. Generate listing copy + price suggestion
    listing = await generate_listing(
        category=cv_result["category"],
        materials=cv_result["materials"],
        region=None,
        transcript=transcript,
        language=req.language,
    )

    return {**listing, "cvConfidence": cv_result.get("confidence")}
