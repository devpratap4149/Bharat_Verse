# Artisan Studio AI API contract

The React page calls a backend service. The backend is not included in this frontend change.

## POST /api/ai/artisan-listing

Content-Type: application/json

Request fields:
- artisan_name
- craft
- product_name
- materials
- process
- artisan_story
- village
- district
- source_language

Expected JSON response:
```json
{
  "title": "Suggested product title",
  "description": "Suggested description grounded only in the submitted details",
  "tags": ["craft", "region"]
}
```

## POST /api/ai/transcribe-artisan-story

Content-Type: multipart/form-data

Fields:
- audio: recorded audio file
- language: language code such as hi or en

Expected JSON response:
```json
{
  "transcript": "Transcribed words from the artisan"
}
```

## Safety and product requirements

- Keep model provider keys and privileged database credentials on the server. Never expose them through VITE_ environment variables.
- Treat artisan-submitted text and transcripts as source material. Do not invent origin, age, materials, techniques, certifications or cultural claims.
- Return drafts for artisan review. Never publish generated text automatically.
- Clearly distinguish artisan-declared information from independently verified information.
- Obtain consent before recording or processing a voice story; explain retention and deletion options.
- Validate file type and size, rate-limit endpoints, and authenticate any endpoint that stores private data.
- The frontend currently saves drafts in browser localStorage. This is local to that browser and is not a shared or secure database.
