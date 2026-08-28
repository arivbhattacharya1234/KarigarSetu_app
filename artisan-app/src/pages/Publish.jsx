import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, ExternalLink, CheckCircle2 } from "lucide-react";
import { api } from "../api.js";
import BottomNav from "../components/BottomNav.jsx";

const CHANNEL_LABELS = {
  native: "Karigar Setu (native)",
  india_handmade: "India Handmade",
  etsy: "Etsy",
  unfade: "Unfade",
  kreate: "Kreate",
};

function feeText(row) {
  if (row.feeType === "zero") return "0% commission";
  if (row.feeType === "mixed") return `${row.feeValue}% + $0.20/listing`;
  if (row.feeType === "flat" || row.feeType === "percent") return `${row.feeValue}% commission`;
  return "";
}

export default function Publish() {
  const { id } = useParams();
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState({});
  const [error, setError] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api
      .publishPreview(id)
      .then((rows) => {
        setPreview(rows);
        const init = {};
        rows.forEach((r) => { init[r.channel] = r.channel === "native"; });
        setSelected(init);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  function toggle(channel) {
    if (channel === "native") return; // native is always on -- it's the one real, working adapter
    setSelected((s) => ({ ...s, [channel]: !s[channel] }));
  }

  async function handlePublish() {
    const channelNames = Object.entries(selected).filter(([, v]) => v).map(([k]) => k);
    if (channelNames.length === 0) return;
    setPublishing(true);
    setError(null);
    try {
      const res = await api.publish(id, channelNames);
      setResult(res);
      api.indexProduct(id).catch(() => {}); // fire-and-forget, for buyer search
    } catch (err) {
      setError(err.message || "Couldn't publish. Check the backend is running.");
    } finally {
      setPublishing(false);
    }
  }

  if (result) {
    return (
      <>
        <div className="screen">
          <div className="center-col" style={{ marginBottom: 6 }}>
            <CheckCircle2 size={40} color="var(--sage)" />
            <h1 style={{ fontSize: 21, marginTop: 8 }}>Published!</h1>
            <p className="muted">Your product is live with a verifiable authenticity certificate.</p>
          </div>

          <div className="cert-card" style={{ margin: "16px 0" }}>
            <h3>Authenticity Certificate</h3>
            <div className="qr-wrap">
              <img src={result.certificate.qrDataUrl} alt="Certificate QR code" />
            </div>
            <div className="cert-verified-row">
              <ShieldCheck size={16} /> Tamper-evident · publicly verifiable
            </div>
            <div className="hash">{result.certificate.hash}</div>
          </div>

          <h3 style={{ fontSize: 15, marginBottom: 8 }}>Where it's going</h3>
          {result.syncs.map((s) => (
            <div key={s.id} className="card tight channel-row">
              <div className="channel-name">{CHANNEL_LABELS[s.channel?.name] || s.channel?.name}</div>
              <span className={`badge ${s.status}`}>{s.status}</span>
            </div>
          ))}

          <div className="spacer" />
          <Link to="/home" className="btn btn-primary" style={{ textDecoration: "none" }}>
            Back to home
          </Link>
        </div>
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <div className="screen">
        <Link to={`/product/${id}/review`} className="btn-sm btn-ghost" style={{ width: "auto", display: "inline-flex", marginBottom: 16, textDecoration: "none" }}>
          <ArrowLeft size={14} /> Back
        </Link>

        <h1 style={{ fontSize: 21 }}>Publish everywhere</h1>
        <p className="muted" style={{ marginBottom: 16 }}>
          Every channel shows its real fee upfront — no stacked or hidden charges. Native marketplace
          publishing is real; the others are wired the same way and ready for real API keys.
        </p>

        {error && <div className="error-banner">{error}</div>}

        {!preview && <div className="muted">Loading fee preview…</div>}

        {preview && (
          <div className="card">
            {preview.map((row) => (
              <div key={row.channel} className="channel-row">
                <div>
                  <div className="channel-name">{CHANNEL_LABELS[row.channel] || row.channel}</div>
                  <div className="channel-fee">{feeText(row)}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className="channel-net">₹{row.netToArtisan}<div style={{ fontSize: 10, color: "var(--sage)", fontWeight: 600 }}>net to you</div></div>
                  <button
                    className={`toggle ${selected[row.channel] ? "on" : ""}`}
                    onClick={() => toggle(row.channel)}
                    disabled={row.channel === "native"}
                    aria-label={`Toggle ${row.channel}`}
                  >
                    <span className="knob" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="spacer" />
        <button className="btn btn-primary" onClick={handlePublish} disabled={publishing || !preview}>
          {publishing ? "Publishing & generating certificate…" : "Publish now"}
        </button>
      </div>
      <BottomNav />
    </>
  );
}
