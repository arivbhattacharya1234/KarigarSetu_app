import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mic, MicOff, ArrowRight, Sparkles } from "lucide-react";
import { LANGUAGES } from "../languages.js";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api.js";
import { getSpeechRecognition } from "../lib/media.js";

export default function Onboarding() {
  const navigate = useNavigate();
  const { setArtisan } = useApp();

  const [language, setLanguage] = useState(null);
  const [step, setStep] = useState("language"); // language | details
  const [listening, setListening] = useState(false);
  const [voiceSupported] = useState(() => !!getSpeechRecognition());

  const [form, setForm] = useState({ name: "", phone: "", region: "", craftCluster: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function fillByVoice(field) {
    const recognizer = getSpeechRecognition();
    if (!recognizer) return;
    recognizer.lang = language === "hi" ? "hi-IN" : language === "bn" ? "bn-IN" : language === "ta" ? "ta-IN" : "en-IN";
    recognizer.onresult = (e) => update(field, e.results[0][0].transcript);
    recognizer.onstart = () => setListening(true);
    recognizer.onend = () => setListening(false);
    recognizer.onerror = () => setListening(false);
    recognizer.start();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.phone) {
      setError("Name and phone number are needed to create your account.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const artisan = await api.createArtisan({
        name: form.name,
        phone: form.phone,
        preferredLanguage: language || "hi",
        region: form.region || undefined,
        craftCluster: form.craftCluster || undefined,
      });
      setArtisan(artisan);
      navigate("/home");
    } catch (err) {
      setError(err.message || "Couldn't create your account. Check the backend is running.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "language") {
    return (
      <div className="screen no-nav center-col" style={{ paddingTop: 36 }}>
        <div className="icon-badge xl">
          <Sparkles size={40} />
        </div>
        <h1 style={{ marginTop: 18, fontSize: 26 }}>Karigar Setu</h1>
        <p className="muted" style={{ marginBottom: 26 }}>Choose your language to begin</p>

        <div className="chip-grid" style={{ width: "100%" }}>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              className={`chip ${language === l.code ? "selected" : ""}`}
              onClick={() => setLanguage(l.code)}
            >
              <div className="native">{l.native}</div>
              <div className="english">{l.english}</div>
            </button>
          ))}
        </div>

        <div className="spacer" />
        <button className="btn btn-primary" disabled={!language} onClick={() => setStep("details")}>
          Continue <ArrowRight size={18} />
        </button>

        {voiceSupported && (
          <button
            className="btn btn-ghost"
            style={{ marginTop: 10 }}
            onClick={() => {
              setLanguage(language || "hi");
              setStep("details");
            }}
          >
            <Mic size={18} /> Or start entirely by voice
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="screen no-nav">
      <button className="btn-sm btn-ghost" style={{ width: "auto", marginBottom: 16 }} onClick={() => setStep("language")}>
        ← Change language
      </button>

      <h1 style={{ fontSize: 22 }}>Tell us about you</h1>
      <p className="muted" style={{ marginBottom: 20 }}>
        Tap the mic next to any field to answer by voice instead of typing.
      </p>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit}>
        <VoiceField
          label="Your name"
          value={form.name}
          onChange={(v) => update("name", v)}
          onVoice={() => fillByVoice("name")}
          listening={listening}
          voiceSupported={voiceSupported}
          placeholder="e.g. Radha Devi"
        />
        <div className="field">
          <label>Phone number</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="10-digit mobile number"
          />
        </div>
        <VoiceField
          label="Village / region"
          value={form.region}
          onChange={(v) => update("region", v)}
          onVoice={() => fillByVoice("region")}
          listening={listening}
          voiceSupported={voiceSupported}
          placeholder="e.g. Kutch, Gujarat"
        />
        <VoiceField
          label="Craft (what do you make?)"
          value={form.craftCluster}
          onChange={(v) => update("craftCluster", v)}
          onVoice={() => fillByVoice("craftCluster")}
          listening={listening}
          voiceSupported={voiceSupported}
          placeholder="e.g. Block-printed textiles"
        />

        <div className="field-hint" style={{ marginBottom: 16 }}>
          No paperwork needed to start listing. Identity verification only happens later, before your
          first payout — it never blocks your first product from going live.
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Setting up your account…" : "Start cataloguing"}
        </button>
      </form>
    </div>
  );
}

function VoiceField({ label, value, onChange, onVoice, listening, voiceSupported, placeholder }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
        {voiceSupported && (
          <button
            type="button"
            className="btn-sm btn-ghost"
            style={{ minWidth: 44, padding: 0 }}
            onClick={onVoice}
            aria-label={`Fill ${label} by voice`}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}
