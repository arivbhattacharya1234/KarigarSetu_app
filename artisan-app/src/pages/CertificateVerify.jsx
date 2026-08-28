import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShieldCheck, Sparkles, XCircle } from "lucide-react";
import { api } from "../api.js";

export default function CertificateVerify() {
  const { certId } = useParams();
  const [cert, setCert] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.verifyCertificate(certId).then(setCert).catch((e) => setError(e.message));
  }, [certId]);

  return (
    <div className="screen no-nav center-col" style={{ paddingTop: 40 }}>
      <div className="icon-badge xl">
        <Sparkles size={38} />
      </div>
      <h1 style={{ marginTop: 16, fontSize: 20 }}>Karigar Setu</h1>
      <p className="muted" style={{ marginBottom: 24 }}>Public certificate verification</p>

      {error && (
        <div className="cert-card" style={{ width: "100%", background: "var(--terracotta)" }}>
          <XCircle size={30} />
          <h3>Certificate not found</h3>
          <p style={{ fontSize: 13 }}>This QR code or link doesn't match a valid certificate.</p>
        </div>
      )}

      {!cert && !error && <div className="muted">Checking certificate…</div>}

      {cert && (
        <div className="cert-card" style={{ width: "100%" }}>
          <div className="cert-verified-row" style={{ justifyContent: "center", color: "white", marginBottom: 6 }}>
            <ShieldCheck size={20} /> Genuine, handmade & verified
          </div>
          <div className="divider" style={{ background: "rgba(255,255,255,0.2)" }} />
          <div style={{ textAlign: "left", fontSize: 13.5, lineHeight: 1.9 }}>
            <div><strong>{cert.productTitle}</strong></div>
            <div>Made by {cert.artisanName}</div>
            {cert.craftCluster && <div>Craft: {cert.craftCluster}</div>}
            {cert.region && <div>Region: {cert.region}</div>}
            <div>Issued: {new Date(cert.issuedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</div>
          </div>
          <div className="hash" style={{ marginTop: 12 }}>Hash: {cert.hash}</div>
        </div>
      )}
    </div>
  );
}
