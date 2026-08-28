"""
Product-detail-page recommendations: "more like this" via cosine similarity on embeddings
(personalization/algorithmic discovery -- a gap on every one of the four reference platforms).
"""
from .db import get_connection


def recommend_similar(product_id: str, limit: int = 8) -> list[dict]:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT embedding FROM products WHERE id = %s", [product_id])
            row = cur.fetchone()
            if not row or row[0] is None:
                return []
            target_vec = row[0]

            cur.execute(
                """
                SELECT id, final_title, ai_category, ai_region, final_price,
                       1 - (embedding <=> %s) AS similarity
                FROM products
                WHERE status = 'live' AND id != %s AND embedding IS NOT NULL
                ORDER BY embedding <=> %s
                LIMIT %s
                """,
                [target_vec, product_id, target_vec, limit],
            )
            cols = [d.name for d in cur.description]
            return [dict(zip(cols, r)) for r in cur.fetchall()]
