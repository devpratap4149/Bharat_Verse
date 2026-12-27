const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

async function postJson(path, payload) {
  if (!API_BASE_URL) {
    throw new Error("AI backend is not configured yet. Set VITE_API_BASE_URL to enable AI features.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || data.error || "The AI service could not complete this request.");
  }
  return data;
}

export function generateArtisanListing(payload) {
  return postJson("/api/ai/artisan-listing", payload);
}

export async function transcribeArtisanAudio(audioBlob, language = "hi") {
  if (!API_BASE_URL) {
    throw new Error("AI backend is not configured yet. Set VITE_API_BASE_URL to enable voice transcription.");
  }

  const formData = new FormData();
  formData.append("audio", audioBlob, "artisan-story.webm");
  formData.append("language", language);

  const response = await fetch(`${API_BASE_URL}/api/ai/transcribe-artisan-story`, {
    method: "POST",
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || data.error || "Audio transcription failed.");
  }
  return data;
}
