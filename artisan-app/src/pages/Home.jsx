import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Sparkles, LogOut } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api.js";
import BottomNav from "../components/BottomNav.jsx";

export default function Home() {
  const { artisan, setArtisan } = useApp();
  const [products, setProducts] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getProducts(artisan.id).then(setProducts).catch((e) => setError(e.message));
    api.getOrders(artisan.id).then(setOrders).catch(() => {});
  }, [artisan.id]);

  const earnings = orders.reduce((sum, o) => sum + Number(o.netToArtisan || 0), 0);
  const syncedChannels = new Set();
  (products || []).forEach((p) => (p.syncs || []).forEach((s) => { if (s.status === "synced") syncedChannels.add(s.channelId); }));

  return (
    <>
      <div className="screen">
        <div className="topbar" style={{ padding: 0, marginBottom: 16 }}>
          <div className="brand">
            <div className="icon-badge" style={{ width: 34, height: 34 }}>
              <Sparkles size={16} />
            </div>
            Namaste, {artisan.name.split(" ")[0]}
          </div>
          <button
            className="btn-sm btn-ghost"
            style={{ display: "flex", alignItems: "center", gap: 4 }}
            onClick={() => setArtisan(null)}
          >
            <LogOut size={14} /> Switch
          </button>
        </div>

        {error && <div className="error-banner">Couldn't reach the backend ({error}). Is it running on :4000?</div>}

        <div className="stat-grid">
          <div className="card tight">
            <div className="stat-value">₹{Math.round(earnings).toLocaleString("en-IN")}</div>
            <div className="stat-label">This month's earnings</div>
          </div>
          <div className="card tight">
            <div className="stat-value">{syncedChannels.size}</div>
            <div className="stat-label">Marketplaces synced</div>
          </div>
        </div>

        <Link to="/capture" className="btn btn-primary" style={{ textDecoration: "none", marginBottom: 20 }}>
          <Plus size={18} /> Add product
        </Link>

        <h3 style={{ fontSize: 15, marginBottom: 10 }}>Your products</h3>

        {products === null && <div className="muted">Loading your products…</div>}

        {products && products.length === 0 && (
          <div className="empty-state">
            <h3>No products yet</h3>
            <p>Photograph something you've made and let AI write the listing for you.</p>
          </div>
        )}

        {(products || []).map((p) => (
          <Link
            key={p.id}
            to={p.status === "draft" ? `/product/${p.id}/review` : `/product/${p.id}/publish`}
            className="card product-card"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <img className="product-thumb" src={p.photoUrls?.[0]} alt="" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="product-title">{p.finalTitle || p.aiTitle || "Untitled draft"}</div>
              <div className="product-sub">
                {p.finalPrice ? `₹${p.finalPrice}` : "Draft"} · <span className={`badge ${p.status}`}>{p.status}</span>
              </div>
              <div className="sync-row">
                {(p.syncs || []).map((s) => (
                  <span key={s.id} className={`badge ${s.status}`}>{s.channel?.name?.replace(/_/g, " ")}</span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
      <BottomNav />
    </>
  );
}
