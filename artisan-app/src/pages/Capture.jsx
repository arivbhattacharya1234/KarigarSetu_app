import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Mic, Square, X, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api.js";
import { fileToDataUrl, createRecorder } from "../lib/media.js";
import BottomNav from "../components/BottomNav.jsx";

export default function Capture() {
  const { artisan } = useApp();
  const navigate = useNavigate();

  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [voiceDataUrl, setVoiceDataUrl] = useState(null);
  const [recorder] = useState(() => createRecorder());
  const [recording, setRecording] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoDataUrl(await fileToDataUrl(file));
  }

  async function toggleRecording() {
    if (!recorder) return;
    if (!recording) {
      await recorder.start();
      setRecording(true);
    } else {
      setRecording(false);
      const dataUrl = await recorder.stop();
      setVoiceDataUrl(dataUrl);
    }
  }

  async function handleSubmit() {
    if (!photoDataUrl) {
      setError("Add a photo of the product first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const product = await api.createProduct({
        artisanId: artisan.id,
        photoUrls: [photoDataUrl],
        voiceNoteUrl: voiceDataUrl || undefined,
        language: artisan.preferredLanguage,
      });
      navigate(`/product/${product.id}/review`);
    } catch (err) {
      setError(err.message || "Couldn't reach the AI cataloguing pipeline.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitting) {
    return (
      <div className="screen no-nav center-col" style={{ paddingTop: 120 }}>
        <div className="icon-badge xl" style={{ animation: "pulse 1.4s infinite" }}>
          <Sparkles size={40} />
        </div>
        <h2 style={{ marginTop: 20 }}>Writing your listing…</h2>
        <p className="muted">Reading the photo, detecting materials and craft style</p>
      </div>
    );
  }

  return (
    <>
      <div className="screen">
        <h1 style={{ fontSize: 22 }}>New product</h1>
        <p className="muted" style={{ marginBottom: 18 }}>
          Photograph the item. Add a voice note about it if you like — AI will write the title,
          description, and price for you.
        </p>

        {error && <div className="error-banner">{error}</div>}

        <label className="photo-drop" style={{ marginBottom: 16 }}>
          {photoDataUrl ? (
            <>
              <img src={photoDataUrl} alt="Product" />
              <button
                type="button"
                className="btn-sm btn-ghost"
                style={{ position: "absolute", top: 8, right: 8, width: 32, padding: 0 }}
                onClick={(e) => { e.preventDefault(); setPhotoDataUrl(null); }}
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <Camera size={32} />
              <span style={{ fontWeight: 700, fontSize: 14 }}>Tap to take or choose a photo</span>
            </>
          )}
          <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} />
        </label>

        <div className="card center-col">
          <div className="stat-label" style={{ marginBottom: 10 }}>Voice note (optional)</div>
          {recorder ? (
            <>
              <button
                className={`voice-btn ${recording ? "recording" : ""}`}
                onClick={toggleRecording}
                type="button"
                aria-label={recording ? "Stop recording" : "Start recording"}
              >
                {recording ? <Square size={26} /> : <Mic size={30} />}
              </button>
              <p className="muted" style={{ marginTop: 10 }}>
                {recording ? "Recording — tap to stop" : voiceDataUrl ? "Voice note captured ✓" : "Tap to describe your product"}
              </p>
            </>
          ) : (
            <p className="muted">Voice recording isn't supported in this browser — that's fine, AI will work from the photo alone.</p>
          )}
        </div>

        <div className="spacer" />
        <button className="btn btn-primary" onClick={handleSubmit} disabled={!photoDataUrl}>
          <Sparkles size={18} /> Generate AI listing
        </button>
      </div>
      <BottomNav />
    </>
  );
}
