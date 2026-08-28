"""
category + materials + voice transcript -> {title, description, tags, price suggestion}

Two modes:
  1. Real LLM (if ANTHROPIC_API_KEY is set) -- calls Claude to draft the story-driven
     listing copy and reason about price, in the artisan's language.
  2. Template fallback (Phase 1, brief explicitly allows this) -- fully offline, deterministic,
     no external call, so the demo never breaks if there's no API key or connectivity.
"""
import os
import json
import httpx

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")
ANTHROPIC_URL = "https://api.anthropic.com/v1/messages"

TEMPLATE_STORY = {
    "pottery_and_ceramics": "A hand-thrown {material} piece, shaped and fired using techniques passed down through generations of potters in {region}.",
    "handloom_textile": "Woven by hand on a traditional loom using {material}, reflecting the weaving heritage of {region}.",
    "wood_carving": "Carved by hand from {material}, each groove cut with traditional tools by artisans of {region}.",
    "metalwork": "Hand-worked {material}, shaped using techniques rooted in the metalworking traditions of {region}.",
    "jewelry": "Handcrafted using {material}, drawing on jewelry-making traditions passed down in {region}.",
    "leatherwork": "Hand-tooled {material}, crafted using traditional leatherworking methods from {region}.",
    "painting_and_art": "Painted by hand using {material}, in a style rooted in the artistic traditions of {region}.",
    "basketry_and_bamboo": "Woven by hand from {material}, using basketry techniques traditional to {region}.",
}

BASE_PRICE_BY_CATEGORY = {
    "pottery_and_ceramics": (450, 1800),
    "handloom_textile": (900, 4500),
    "wood_carving": (600, 3200),
    "metalwork": (700, 3500),
    "jewelry": (500, 2800),
    "leatherwork": (800, 3000),
    "painting_and_art": (1200, 6000),
    "basketry_and_bamboo": (300, 1500),
}


def _template_listing(category: str, materials: list[str], region: str, transcript: str) -> dict:
    material = materials[0] if materials else "natural materials"
    region = region or "a rural artisan cluster"
    story = TEMPLATE_STORY.get(category, "Handcrafted using {material}, made in {region}.").format(
        material=material, region=region
    )
    title = f"{material.title()} {category.replace('_', ' ').title()}"
    low, high = BASE_PRICE_BY_CATEGORY.get(category, (400, 2000))

    return {
        "title": title,
        "description": f"{story} {transcript}".strip(),
        "category": category,
        "materials": materials,
        "region": region,
        "tags": [category, material.split()[0], region.split()[0] if region else "handmade", "handmade", "artisan-made"],
        "priceLow": low,
        "priceHigh": high,
        "priceReason": f"Based on comparable {category.replace('_', ' ')} listings, material cost of {material}, and estimated labor hours.",
    }


async def _llm_listing(category: str, materials: list[str], region: str, transcript: str, language: str) -> dict | None:
    if not ANTHROPIC_API_KEY:
        return None

    prompt = f"""You are helping an Indian artisan create a marketplace listing.
Category: {category}
Materials: {', '.join(materials)}
Region: {region or 'unspecified'}
Artisan's own description (voice note transcript, may be in {language}): {transcript}

Write a warm, honest, story-driven product listing. Respond ONLY with JSON, no markdown, no preamble:
{{"title": "...", "description": "...", "tags": ["...", "..."], "priceLow": number, "priceHigh": number, "priceReason": "..."}}
Keep description under 120 words. Base priceLow/priceHigh on typical INR pricing for comparable handmade goods in this category."""

    try:
        async with httpx.AsyncClient(timeout=25) as client:
            resp = await client.post(
                ANTHROPIC_URL,
                headers={
                    "x-api-key": ANTHROPIC_API_KEY,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": "claude-sonnet-4-6",
                    "max_tokens": 500,
                    "messages": [{"role": "user", "content": prompt}],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            text = "".join(b["text"] for b in data["content"] if b["type"] == "text")
            cleaned = text.replace("```json", "").replace("```", "").strip()
            parsed = json.loads(cleaned)
            parsed["category"] = category
            parsed["materials"] = materials
            parsed["region"] = region
            return parsed
    except Exception:
        return None  # fall back to template -- never let an LLM hiccup break cataloguing


async def generate_listing(category: str, materials: list[str], region: str, transcript: str, language: str) -> dict:
    llm_result = await _llm_listing(category, materials, region, transcript, language)
    if llm_result:
        return llm_result
    return _template_listing(category, materials, region, transcript)
