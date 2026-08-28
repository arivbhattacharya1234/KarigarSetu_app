// Minimum at MVP: Hindi + English + one regional language, end-to-end.
// Architecture supports adding more without code changes (just extend this list).
export const LANGUAGES = [
  { code: "hi", native: "हिंदी", english: "Hindi" },
  { code: "en", native: "English", english: "English" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "te", native: "తెలుగు", english: "Telugu" },
  { code: "mr", native: "मराठी", english: "Marathi" },
  { code: "gu", native: "ગુજરાતી", english: "Gujarati" },
  { code: "pa", native: "ਪੰਜਾਬੀ", english: "Punjabi" },
];

export function langLabel(code) {
  const l = LANGUAGES.find((x) => x.code === code);
  return l ? l.native : code;
}
