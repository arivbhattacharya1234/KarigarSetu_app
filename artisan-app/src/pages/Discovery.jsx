import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Mic, ShieldCheck, ArrowLeft } from "lucide-react";
import { api } from "../api.js";
import { getSpeechRecognition } from "../lib/media.js";

const CATEGORIES = ["Textiles", "Pottery", "Jewelry", "Woodwork", "Metalwork", "Paintings"];

export default function Discovery() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(null);
  const [listening, setListening] = useState(false);
  const [voiceSupported] = useState(() => !!getSpeechRecognition());
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setProducts(null);

    async function run() {
      // Try the real semantic search first (needs pgvector + indexed products).
      try {
        const res = await api.search({ q: query, craftType: category || "" });
        if (cancelled) return;
        if (res.results?.length) {
          setUsingFallback(false);
          setProducts(
            res.results.map((r) => ({
              id: r.id,
              title: r.final_title,
              price: r.final_price,
              category: r.ai_category,
              region: r.ai_region,
              photo: null,
            }))
          );
          return;
        }
        throw new Error("no results from search service");
      } catch {
        // Graceful degrade: filter the live product list client-side. Keeps buyer browsing
        // working even before pgvector / embeddings are set up.
        try {
          const list = await api.getProducts(undefined, "live");
          if (cancelled) return;
          setUsingFallback(true);
          const filtered = list
            .filter((p) => !category || p.aiCategory === category)
            .filter((p) => !query || `${p.finalTitle} ${p.finalDescription}`.toLowerCase().includes(query.toLowerCase()));
          setProducts(
            filtered.map((p) => ({
              id: p.id,
              title: p.finalTitle,
              price: p.finalPrice,
              category: p.aiCategory,
              region: p.aiRegion,
              photo: p.photoUrls?.[0],
            }))
          );
        } catch (err) {
          if (!cancelled) setError(err.message);
        }
      }
    }
    run();
    return () => { cancelled = true; };
  }, [query, category]);

  function voiceSearch() {
    const recognizer = getSpeechRecognition();
    if (!recognizer) return;
    recognizer.lang = "en-IN";
    recognizer.onresult = (e) => setQuery(e.results[0][0].transcript);
    recognizer.onstart = () => setListening(true);
    recognizer.onend = () => setListening(false);
    recognizer.onerror = () => setListening(false);
    recognizer.start();
  }

  return (
    <div className="screen no-nav">
      <Link to="/home" className="btn-sm btn-ghost" style={{ width: "auto", display: "inline-flex", marginBottom: 14, textDecoration: "none" }}>
        <ArrowLeft size={14} /> Seller view
      </Link>

      <h1 style={{ fontSize: 21 }}>Discover handmade</h1>
      <p className="muted" style={{ marginBottom: 14 }}>Every listing here carries a verified authenticity certificate.</p>

      <div className="search-bar">
        <Search size={17} color="var(--sage)" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search craft, material, region…" />
        {voiceSupported && (
          <button className="btn-sm btn-ghost" style={{ minWidth: 36, padding: 0 }} onClick={voiceSearch}>
            <Mic size={16} color={listening ? "var(--terracotta)" : undefined} />
          </button>
        )}
      </div>

      <div className="filter-chip-row">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`filter-chip ${category === c ? "selected" : ""}`}
            onClick={() => setCategory(category === c ? null : c)}
          >
            {c}
          </button>
        ))}
      </div>

      {error && <div className="error-banner">{error}</div>}
      {usingFallback && !error && (
        <div className="field-hint" style={{ marginBottom: 12 }}>
          Showing recent listings — semantic search comes online once products are indexed.
        </div>
      )}

      {products === null && <div className="muted">Loading products…</div>}

      {products && products.length === 0 && (
        <div className="empty-state">
          <h3>No listings yet</h3>
          <p>Published products from artisans will appear here.</p>
        </div>
      )}

      <div className="discover-grid">
        {(products || []).map((p) => (
          <Link key={p.id} to={`/buyer/product/${p.id}`} className="discover-card" style={{ textDecoration: "none", color: "inherit" }}>
            {p.photo ? <img src={p.photo} alt="" /> : <div style={{ aspectRatio: "1", background: "var(--sand)" }} />}
            <div className="body">
              <div className="title">{p.title || "Handmade product"}</div>
              {p.price ? <div className="price">₹{p.price}</div> : null}
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 5 }}>
                <ShieldCheck size={12} color="var(--sage)" />
                <span style={{ fontSize: 10.5, color: "var(--sage)", fontWeight: 700 }}>Verified</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
