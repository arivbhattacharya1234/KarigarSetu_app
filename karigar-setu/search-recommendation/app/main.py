from fastapi import FastAPI
from pydantic import BaseModel

from .embeddings import embed_text, build_product_text
from .db import get_connection
from .search import search_products
from .recommend import recommend_similar

app = FastAPI(title="Karigar Setu - Search & Recommendation Service")


class IndexRequest(BaseModel):
    productId: str
    title: str | None = None
    description: str | None = None
    category: str | None = None
    tags: list[str] = []
    region: str | None = None


@app.get("/health")
async def health():
    return {"status": "ok", "service": "search-recommendation"}


@app.post("/index")
async def index_product(req: IndexRequest):
    """Called by backend-api right after a product goes live -- computes + stores its embedding."""
    text = build_product_text(req.title, req.description, req.category, req.tags, req.region)
    vec = embed_text(text)
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("UPDATE products SET embedding = %s WHERE id = %s", [vec, req.productId])
    return {"indexed": True, "productId": req.productId}


@app.get("/search")
async def search(q: str = "", craftType: str = "", region: str = "", lang: str = "en"):
    results = search_products(query=q, craft_type=craftType, region=region)
    return {"query": q, "results": results}


@app.get("/recommend/{product_id}")
async def recommend(product_id: str):
    return {"productId": product_id, "recommendations": recommend_similar(product_id)}
