"""
Buyer-facing search: text query -> ranked products, with optional craftType/region filters and
voice-input support (the caller transcribes voice client-side or via the AI service, then sends
plain text here). Closes India Handmade's flat browsable list and Etsy's noisy, non-curated search.
"""
from .embeddings import embed_text
from .db import get_connection


def search_products(query: str, craft_type: str = "", region: str = "", limit: int = 20) -> list[dict]:
    query_vec = embed_text(query) if query else None

    filters = ["status = 'live'"]
    params: list = []
    if craft_type:
        filters.append("ai_category = %s")
        params.append(craft_type)
    if region:
        filters.append("ai_region ILIKE %s")
        params.append(f"%{region}%")
    where_clause = " AND ".join(filters)

    with get_connection() as conn:
        with conn.cursor() as cur:
            if query_vec is not None:
                sql = f"""
                    SELECT id, final_title, final_description, ai_category, ai_region, final_price,
                           1 - (embedding <=> %s) AS similarity
                    FROM products
                    WHERE {where_clause} AND embedding IS NOT NULL
                    ORDER BY embedding <=> %s
                    LIMIT %s
                """
                cur.execute(sql, [query_vec] + params + [query_vec, limit])
            else:
                sql = f"""
                    SELECT id, final_title, final_description, ai_category, ai_region, final_price, NULL as similarity
                    FROM products
                    WHERE {where_clause}
                    ORDER BY created_at DESC
                    LIMIT %s
                """
                cur.execute(sql, params + [limit])

            cols = [d.name for d in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]
