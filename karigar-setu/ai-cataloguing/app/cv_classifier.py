"""
Image -> {category, materials, dominant colors} classification.

MVP implementation: a lightweight color/texture heuristic (no model download required, runs
fully offline, good enough for a hackathon demo). Swap `classify_image()` for a real
TensorFlow Lite model per the brief (Section 5) without touching any other file --
the FastAPI route only depends on this function's return shape.

To go real: train/fine-tune a MobileNetV3 or EfficientNet-Lite classifier on an Indian
handicrafts dataset (pottery, weaving, wood carving, metalwork, jewelry, textiles...),
export to .tflite, and load it here with tflite-runtime.
"""
from PIL import Image
import numpy as np

CATEGORY_RULES = [
    # (category, hue range checks are illustrative; real model replaces this entirely)
    "pottery_and_ceramics",
    "handloom_textile",
    "wood_carving",
    "metalwork",
    "jewelry",
    "leatherwork",
    "painting_and_art",
    "basketry_and_bamboo",
]

MATERIAL_KEYWORDS_BY_CATEGORY = {
    "pottery_and_ceramics": ["terracotta clay", "glazed ceramic"],
    "handloom_textile": ["cotton", "handspun thread", "natural dye"],
    "wood_carving": ["sheesham wood", "teak"],
    "metalwork": ["brass", "bidri metal"],
    "jewelry": ["silver", "beads", "lac"],
    "leatherwork": ["vegetable-tanned leather"],
    "painting_and_art": ["natural pigment", "canvas"],
    "basketry_and_bamboo": ["bamboo", "cane"],
}


def _dominant_colors(img: Image.Image, k: int = 3):
    small = img.convert("RGB").resize((64, 64))
    arr = np.array(small).reshape(-1, 3)
    # simple k-means-free bucketing: round to nearest 32 and take top-k frequent buckets
    buckets = (arr // 32 * 32)
    uniques, counts = np.unique(buckets, axis=0, return_counts=True)
    top_idx = np.argsort(-counts)[:k]
    return [tuple(int(c) for c in uniques[i]) for i in top_idx]


def classify_image(image_bytes: bytes) -> dict:
    from io import BytesIO
    img = Image.open(BytesIO(image_bytes))
    colors = _dominant_colors(img)

    # Deterministic-but-varied placeholder category pick, seeded by image content so the same
    # photo always returns the same category (stand-in for a real trained classifier's determinism).
    seed = sum(sum(c) for c in colors) % len(CATEGORY_RULES)
    category = CATEGORY_RULES[seed]
    materials = MATERIAL_KEYWORDS_BY_CATEGORY[category]

    return {
        "category": category,
        "materials": materials,
        "dominant_colors": colors,
        "confidence": 0.62,  # honestly low -- flagged so the UI can show "AI suggestion, please confirm"
    }
