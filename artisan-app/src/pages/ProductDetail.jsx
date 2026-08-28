import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, MapPin } from "lucide-react";
import { api } from "../api.js";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getProduct(id).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="screen no-nav error-banner">{error}</div>;
  if (!product) return <div className="screen no-nav muted">Loading…</div>;

  return (
    <div className="screen no-nav">
      <Link to="/buyer" className="btn-sm btn-ghost" style={{ width: "auto", display: "inline-flex", marginBottom: 14, textDecoration: "none" }}>
        <ArrowLeft size={14} /> Back to browse
      </Link>

      <img src={product.photoUrls?.[0]} alt="" style={{ width: "100%", borderRadius: 16, aspectRatio: "4/3", objectFit: "cover", marginBottom: 14 }} />

      <h1 style={{ fontSize: 20 }}>{product.finalTitle}</h1>
      <div className="price-hero" style={{ padding: "2px 0 12px", textAlign: "left" }}>
        <div className="amount" style={{ fontSize: 26 }}>₹{product.finalPrice}</div>
      </div>

      <p style={{ fontSize: 14.5, lineHeight: 1.6 }}>{product.finalDescription}</p>

      {product.tags?.length > 0 && (
        <div className="tag-row" style={{ marginBottom: 16 }}>
          {product.finalTags?.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      )}

      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 14 }}>{product.artisan?.name}</div>
        {(product.artisan?.craftCluster || product.artisan?.region) && (
          <div className="muted" style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
            <MapPin size={13} /> {product.artisan?.craftCluster}{product.artisan?.craftCluster && product.artisan?.region ? " · " : ""}{product.artisan?.region}
          </div>
        )}
      </div>

      {product.certificateId ? (
        <Link to={`/verify/${product.certificateId}`} className="card tight" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
          <ShieldCheck size={22} color="var(--sage)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13.5 }}>Authenticity verified</div>
            <div className="muted" style={{ fontSize: 12 }}>Tap to view the public certificate</div>
          </div>
        </Link>
      ) : (
        <div className="field-hint">This listing hasn't been published with a certificate yet.</div>
      )}
    </div>
  );
}
