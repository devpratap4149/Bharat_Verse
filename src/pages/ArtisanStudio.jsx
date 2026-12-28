import { useEffect, useRef, useState } from "react";
// import { generateArtisanListing, isApiConfigured, transcribeArtisanAudio } from "../services/api";.
import { generateArtisanListing, isApiConfigured } from "../services/api";
import "./ArtisanStudio.css";

const STORAGE_KEY = "bharatverse-artisan-studio-draft";

const emptyForm = {
  artisanName: "",
  craft: "",
  village: "",
  district: "",
  language: "hi",
  productName: "",
  materials: "",
  process: "",
  story: "",
  price: "",
  contact: "",
};

export default function ArtisanStudio() {
  const [form, setForm] = useState(() => {
    try {
      return { ...emptyForm, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
    } catch {
      return emptyForm;
    }
  });
  const [generated, setGenerated] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  // const recorderRef = useRef(null);
  // const chunksRef = useRef([]);

  const recognitionRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  }, [form]);

  // useEffect(() => () => {
  //   if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  // }, []);

  useEffect(() => {
  return () => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
  };
  }, []);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const saveDraft = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setStatus("Draft saved in this browser. It has not been published.");
  };

  const createListing = async () => {
    setBusy(true);
    setStatus("");
    try {
      const result = await generateArtisanListing({
        artisan_name: form.artisanName,
        craft: form.craft,
        product_name: form.productName,
        materials: form.materials,
        process: form.process,
        artisan_story: form.story,
        village: form.village,
        district: form.district,
        source_language: form.language,
      });
      setGenerated(result);
      setStatus("AI draft generated. Please review every detail before using it.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  };

  // const toggleRecording = async () => {
  //   if (recording && recorderRef.current) {
  //     recorderRef.current.stop();
  //     setRecording(false);
  //     return;
  //   }

  //   if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
  //     setStatus("Audio recording is not supported in this browser. You can type the story instead.");
  //     return;
  //   }

  //   try {
  //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  //     const recorder = new MediaRecorder(stream);
  //     recorderRef.current = recorder;
  //     chunksRef.current = [];
  //     recorder.ondataavailable = (event) => {
  //       if (event.data.size) chunksRef.current.push(event.data);
  //     };
  //     recorder.onstop = async () => {
  //       stream.getTracks().forEach((track) => track.stop());
  //       const audio = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
  //       setBusy(true);
  //       try {
  //         const result = await transcribeArtisanAudio(audio, form.language);
  //         const transcript = result.transcript || result.text || "";
  //         if (transcript) {
  //           setForm((current) => ({
  //             ...current,
  //             story: current.story ? current.story + "\n" + transcript : transcript,
  //           }));
  //           setStatus("Voice story transcribed. Please check the transcript for mistakes.");
  //         } else {
  //           setStatus("The transcription service returned no text.");
  //         }
  //       } catch (error) {
  //         setStatus(error.message);
  //       } finally {
  //         setBusy(false);
  //       }
  //     };
  //     recorder.start();
  //     setRecording(true);
  //     setStatus("Recording… Select Stop recording when the story is complete.");
  //   } catch {
  //     setStatus("Microphone access was unavailable. Check browser permissions or type the story.");
  //   }
  // };


  const toggleRecording = () => {
  if (recording && recognitionRef.current) {
    setStatus("Finishing voice input...");
    recognitionRef.current.stop();
    return;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setStatus(
      "Speech recognition is not supported in this browser. Try Chrome or Edge, or type your story."
    );
    return;
  }

  const languageLocales = {
    hi: "hi-IN",
    en: "en-IN",
    ur: "ur-PK",
  };

  const recognition = new SpeechRecognition();

  recognition.lang = languageLocales[form.language] || "hi-IN";
  recognition.continuous = true;
  recognition.interimResults = true;

  let recognitionError = false;

  recognition.onstart = () => {
    setRecording(true);
    setStatus("Listening... Speak your artisan story.");
  };

  recognition.onresult = (event) => {
    let finalTranscript = "";
    let interimTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    if (finalTranscript.trim()) {
      setForm((current) => ({
        ...current,
        story: current.story
          ? `${current.story}\n${finalTranscript.trim()}`
          : finalTranscript.trim(),
      }));
    }

    if (interimTranscript.trim()) {
      setStatus("Listening: " + interimTranscript);
    }
  };

  recognition.onerror = (event) => {
    recognitionError = true;

    const messages = {
      "not-allowed": "Microphone permission denied. Allow microphone access in your browser.",
      "service-not-allowed": "The browser speech recognition service is unavailable.",
      "no-speech": "No speech was detected. Please try again.",
      network: "Speech recognition network error. Check your internet connection.",
      "language-not-supported": "This browser does not support the selected language.",
    };

    setStatus(
      messages[event.error] ||
      "Speech recognition encountered an error. Please try again."
    );

    setRecording(false);
  };

  recognition.onend = () => {
    setRecording(false);

    if (recognitionRef.current === recognition) {
      recognitionRef.current = null;
    }

    if (!recognitionError) {
      setStatus((current) =>
        current.startsWith("Listening") ||
        current.startsWith("Finishing")
          ? "Voice input finished. Please review your story."
          : current
      );
    }
  };

  recognitionRef.current = recognition;

  try {
    recognition.start();
  } catch {
    recognitionRef.current = null;
    setRecording(false);
    setStatus("Could not start speech recognition. Please try again.");
  }
};

  return (
    <main className="artisan-studio">
      <section className="studio-hero">
        <p className="studio-eyebrow">BHARATVERSE • ARTISAN TOOLS</p>
        <h1>Your craft. Your story. Your voice.</h1>
        <p>Build a digital profile for your craft and prepare a product story in your own words.</p>
        <span className="studio-local-note">Your current draft is saved in this browser only.</span>
      </section>

      <div className="studio-layout">
        <form className="studio-form" onSubmit={(event) => { event.preventDefault(); saveDraft(); }}>
          <section className="studio-section">
            <div className="studio-section-heading">
              <span>01</span>
              <div><h2>About the artisan</h2><p>Tell visitors who makes the craft.</p></div>
            </div>
            <div className="studio-fields">
              <label>Artisan name<input name="artisanName" value={form.artisanName} onChange={update} placeholder="Your name" /></label>
              <label>Craft tradition<input name="craft" value={form.craft} onChange={update} placeholder="e.g. Chikankari embroidery" /></label>
              <label>Village / town<input name="village" value={form.village} onChange={update} placeholder="Your village or town" /></label>
              <label>District<input name="district" value={form.district} onChange={update} placeholder="Your district" /></label>
            </div>
          </section>

          <section className="studio-section">
            <div className="studio-section-heading">
              <span>02</span>
              <div><h2>About the product</h2><p>Share the details in the way you normally describe your work.</p></div>
            </div>
            <div className="studio-fields">
              <label>Product name<input name="productName" value={form.productName} onChange={update} placeholder="Name of your product" /></label>
              <label>Materials used<input name="materials" value={form.materials} onChange={update} placeholder="Fabric, wood, clay, natural dyes…" /></label>
              <label>Price (optional)<input name="price" value={form.price} onChange={update} placeholder="e.g. 1200 INR" /></label>
              <label>Preferred story language<select name="language" value={form.language} onChange={update}><option value="hi">Hindi</option><option value="en">English</option><option value="ur">Urdu</option></select></label>
              <label className="studio-full">How is it made?<textarea name="process" value={form.process} onChange={update} rows="3" placeholder="Describe the steps, tools and techniques…" /></label>
            </div>
          </section>

          <section className="studio-section">
            <div className="studio-section-heading">
              <span>03</span>
              <div><h2>Your story</h2><p>What should people know about the craft, your family or your community?</p></div>
            </div>
            <label className="studio-story-label">Tell your story<textarea name="story" value={form.story} onChange={update} rows="6" placeholder="Write in your preferred language. You can also record your story…" /></label>
            <div className="studio-actions">
              <button type="button" className="studio-button studio-button-secondary" onClick={toggleRecording} disabled={busy}>{recording ? "Stop recording" : "Record voice story"}</button>
              <button type="button" className="studio-button studio-button-secondary" onClick={saveDraft}>Save draft</button>
              <button type="button" className="studio-button studio-button-primary" onClick={createListing} disabled={busy}>{busy ? "Working…" : "Create AI listing"}</button>
            </div>
            {!isApiConfigured() && <p className="studio-hint">AI tools are waiting for a backend URL. You can still complete and save your draft.</p>}
            {status && <p className="studio-status" role="status">{status}</p>}
          </section>
        </form>

        <aside className="studio-preview">
          <p className="studio-eyebrow">PREVIEW</p>
          <h2>{generated?.title || form.productName || "Your product title"}</h2>
          <p>{generated?.description || "Your reviewed product description will appear here after the AI service is connected."}</p>
          <div className="studio-preview-rule" />
          <dl>
            <div><dt>Artisan</dt><dd>{form.artisanName || "Not added yet"}</dd></div>
            <div><dt>Craft</dt><dd>{form.craft || "Not added yet"}</dd></div>
            <div><dt>Location</dt><dd>{[form.village, form.district].filter(Boolean).join(", ") || "Not added yet"}</dd></div>
            <div><dt>Materials</dt><dd>{form.materials || "Not added yet"}</dd></div>
          </dl>
          {generated?.tags?.length > 0 && <div className="studio-tags">{generated.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
          <p className="studio-review-note">This is a draft, not a verified authenticity certificate or a published listing. Check names, techniques, origin and translations before sharing.</p>
        </aside>
      </div>
    </main>
  );
}
