import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { api } from "../api.js";

export default function DraftReview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [tags, setTags] = useState([]);

  useEffect(() => {
    api
      .getProduct(id)
      .then((p) => {
        setProduct(p);
        setTitle(p.finalTitle || p.aiTitle || "");
        setDescription(p.finalDescription || p.aiDescription || "");
        setPrice(p.finalPrice || p.aiPriceLow || "");
        setTags(p.finalTags?.length ? p.finalTags : p.aiTags || []);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function handleContinue() {
    setSaving(true);
    setError(null);
    try {
      await api.patchProduct(id, { finalTitle: title, finalDescription: description, finalPrice: Number(price), finalTags: tags });
      navigate(`/product/${id}/publish`);
    } catch (err) {
      setError(err.message || "Couldn't save your changes.");
    } finally {
      setSaving(false);
    }
  }

  if (error && !product) return <div className="screen no-nav error-banner">{error}</div>;
  if (!product) return <div className="screen no-nav muted">Loading your AI draft…</div>;

  return (
    <div className="screen no-nav">
      <Link to="/home" className="btn-sm btn-ghost" style={{ width: "auto", display: "inline-flex", marginBottom: 16, textDecoration: "none" }}>
        <ArrowLeft size={14} /> Home
      </Link>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <Sparkles size={18} color="var(--terracotta)" />
        <h1 style={{ fontSize: 20, margin: 0 }}>Your AI-drafted listing</h1>
      </div>
      <p className="muted" style={{ marginBottom: 16 }}>Everything below is editable — change anything before you publish.</p>

      {error && <div className="error-banner">{error}</div>}

      <img src={product.photoUrls?.[0]} alt="" style={{ width: "100%", borderRadius: 16, marginBottom: 16, aspectRatio: "4/3", objectFit: "cover" }} />

      <div className="field">
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="field">
        <label>Story / description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} />
      </div>

      <div className="card">
        <div className="price-hero">
          <div className="stat-label">Suggested price</div>
          <div className="amount">₹{price || 0}</div>
          {product.aiPriceLow && product.aiPriceHigh && (
            <div className="range">Fair range: ₹{product.aiPriceLow} – ₹{product.aiPriceHigh}</div>
          )}
        </div>
        <div className="field" style={{ marginTop: 10, marginBottom: product.aiPriceReason ? 12 : 0 }}>
          <label>Your price (₹)</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        {product.aiPriceReason && <div className="reasoning">{product.aiPriceReason}</div>}
      </div>

      {tags?.length > 0 && (
        <div className="field">
          <label>Tags</label>
          <div className="tag-row">
            {tags.map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        </div>
      )}

      {(product.aiCategory || product.aiMaterials?.length > 0) && (
        <div className="field-hint" style={{ marginBottom: 16 }}>
          AI detected: {product.aiCategory}{product.aiMaterials?.length ? ` · ${product.aiMaterials.join(", ")}` : ""}
        </div>
      )}

      <button className="btn btn-primary" onClick={handleContinue} disabled={saving}>
        {saving ? "Saving…" : "Continue to publish"} <ArrowRight size={18} />
      </button>
    </div>
  );
}
