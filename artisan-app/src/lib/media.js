// Converts a File (photo) into a data: URL. The backend's Product.photoUrls[] just stores
// strings, so a data URL works with zero backend changes and needs no cloud storage for the demo.
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Minimal MediaRecorder wrapper for the "voice note" capture step. Returns null if the
// browser has no mic support -- callers should degrade gracefully (voice note is optional).
export function createRecorder() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return null;

  let mediaRecorder = null;
  let chunks = [];
  let stream = null;

  return {
    start: async () => {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mediaRecorder.start();
    },
    stop: () =>
      new Promise((resolve) => {
        if (!mediaRecorder) return resolve(null);
        mediaRecorder.onstop = async () => {
          const blob = new Blob(chunks, { type: "audio/webm" });
          stream?.getTracks().forEach((t) => t.stop());
          resolve(blob.size > 0 ? await blobToDataUrl(blob) : null);
        };
        mediaRecorder.stop();
      }),
  };
}

// Best-effort speech-to-text for hands-free onboarding (Chrome/Android WebView support this;
// other browsers simply won't offer the voice-fill option, which is a fine degrade).
export function getSpeechRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SR ? new SR() : null;
}
