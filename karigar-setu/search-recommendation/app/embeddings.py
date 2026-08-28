"""
Text -> fixed-length embedding vector (384-dim, matches the pgvector column in Postgres).

MVP implementation: scikit-learn's HashingVectorizer + TF-IDF-style weighting. Deliberately
chosen over a downloaded sentence-transformer model so this service runs fully offline with
zero model downloads (works in restricted/air-gapped environments, starts instantly).

To go real (Phase 2 in the brief): swap `embed_text()` for a multilingual sentence embedding
model appropriate for Indian languages -- e.g. LaBSE or an IndicBERT-derived sentence encoder --
so search also works well cross-lingually (query in Hindi, listing text in Tamil, etc).
Keep the function signature (str -> list[float] of length EMBED_DIM) and nothing else changes.
"""
from sklearn.feature_extraction.text import HashingVectorizer
import numpy as np

EMBED_DIM = 384

_vectorizer = HashingVectorizer(n_features=EMBED_DIM, alternate_sign=False, norm="l2")


def embed_text(text: str) -> list[float]:
    if not text or not text.strip():
        return [0.0] * EMBED_DIM
    vec = _vectorizer.transform([text]).toarray()[0]
    return vec.astype(float).tolist()


def build_product_text(title: str, description: str, category: str, tags: list[str], region: str) -> str:
    parts = [title or "", description or "", category or "", " ".join(tags or []), region or ""]
    return " ".join(p for p in parts if p)
