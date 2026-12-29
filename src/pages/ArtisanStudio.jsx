import { useEffect, useRef, useState } from "react";

import { useAuth } from "../context/AuthContext";
import { supabase } from "../services/supabase";
import {
  generateArtisanListing,
  isApiConfigured,
} from "../services/api";

import "./ArtisanStudio.css";

const STORAGE_KEY = "bharatverse-artisan-studio-draft";

const emptyForm = {
  artisanName: "",
  craft: "",
  village: "",
  district: "",
  experience: "",
  significance: "",
  language: "hi",
  productName: "",
  materials: "",
  process: "",
  story: "",
  price: "",
  contact: "",
};

const PRODUCT_SELECT =
  "id, title, description, price, tags, status, image_url, created_at";

const IMAGE_BUCKET = "product-images";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function getProductImagePath(imageUrl, userId) {
  if (!imageUrl || !userId) return null;

  try {
    const pathname = new URL(imageUrl).pathname;
    const marker =
      `/storage/v1/object/public/${IMAGE_BUCKET}/`;

    const markerIndex = pathname.indexOf(marker);

    if (markerIndex === -1) return null;

    const encodedPath = pathname.slice(
      markerIndex + marker.length
    );

    const path = decodeURIComponent(encodedPath);

    return path.startsWith(`${userId}/`) ? path : null;
  } catch {
    return null;
  }
}

export default function ArtisanStudio() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [form, setForm] = useState(() => {
    try {
      return {
        ...emptyForm,
        ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"),
      };
    } catch {
      return { ...emptyForm };
    }
  });

  const [generated, setGenerated] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [currentImageUrl, setCurrentImageUrl] = useState("");
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);

  const recognitionRef = useRef(null);

  // Save the current form in this browser.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  }, [form]);

  // Create and clean up the temporary image preview URL.
  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreviewUrl(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [selectedImage]);

  // Load artisan profile and saved products from Supabase.
  useEffect(() => {
    let active = true;

    const loadArtisanData = async () => {
      if (!user) {
        setLoadingProducts(false);
        return;
      }

      setLoadingProducts(true);

      try {
        const [profileResult, productsResult] = await Promise.all([
          supabase
            .from("artisan_profiles")
            .select(
              "artisan_name, craft, village, district, bio, preferred_language, experience, significance"
            )
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("products")
            .select(PRODUCT_SELECT)
            .eq("artisan_id", user.id)
            .order("created_at", { ascending: false }),
        ]);

        if (!active) return;

        if (profileResult.error) {
          throw profileResult.error;
        }

        if (productsResult.error) {
          throw productsResult.error;
        }

        if (profileResult.data) {
          const profile = profileResult.data;

          setForm((current) => ({
            ...current,
            artisanName:
              current.artisanName || profile.artisan_name || "",
            craft: current.craft || profile.craft || "",
            village: current.village || profile.village || "",
            district: current.district || profile.district || "",
            experience:
              current.experience || profile.experience || "",
            significance:
              current.significance || profile.significance || "",
            story: current.story || profile.bio || "",
            language:
              profile.preferred_language || current.language,
          }));
        }

        setProducts(productsResult.data || []);
      } catch (error) {
        console.error("Could not load artisan data:", error);
        setStatus(
          error.message || "Could not load your saved listings."
        );
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    };

    loadArtisanData();

    return () => {
      active = false;
    };
  }, [user]);

  // Stop voice recognition when the component unmounts.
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

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (name === "productName" && selectedProductId) {
      setGenerated((current) =>
        current ? { ...current, title: value } : current
      );
    }
  };

  // Validate and select a product image.
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (
      !Object.prototype.hasOwnProperty.call(
        ALLOWED_IMAGE_TYPES,
        file.type
      )
    ) {
      setStatus("Please select a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setStatus("Image size must be 5 MB or less.");
      return;
    }

    setSelectedImage(file);
    setRemoveCurrentImage(false);
    setStatus("Image selected. Save your listing to upload it.");
  };

  const clearSelectedImage = () => {
    setSelectedImage(null);
    setRemoveCurrentImage(false);
  };

  const markImageForRemoval = () => {
    setSelectedImage(null);
    setRemoveCurrentImage(true);
  };

  // Reopen a saved product for editing.
  const openSavedProduct = (product) => {
    setSelectedProductId(product.id);
    setSelectedImage(null);
    setCurrentImageUrl(product.image_url || "");
    setRemoveCurrentImage(false);

    setForm((current) => ({
      ...current,
      productName: product.title || "",
      price:
        product.price == null ? "" : String(product.price),
    }));

    setGenerated({
      title: product.title || "",
      description: product.description || "",
      tags: Array.isArray(product.tags) ? product.tags : [],
    });

    setStatus(`Opened "${product.title}" for editing.`);
  };

  // Start a fresh product instead of editing the selected one.
  const startNewListing = () => {
    setSelectedProductId(null);
    setGenerated(null);
    setSelectedImage(null);
    setCurrentImageUrl("");
    setRemoveCurrentImage(false);

    setForm((current) => ({
      ...current,
      productName: "",
      materials: "",
      process: "",
      price: "",
    }));

    setStatus("Ready to create a new product listing.");
  };

  // Reload the artisan's product list after saving.
  const refreshProducts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("artisan_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    setProducts(data || []);
  };

  // Upload a selected image to the artisan's own Storage folder.
  const uploadProductImage = async (file) => {
    const extension = ALLOWED_IMAGE_TYPES[file.type];

    if (!extension) {
      throw new Error("Unsupported image format.");
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("Image size must be 5 MB or less.");
    }

    if (!globalThis.crypto?.randomUUID) {
      throw new Error(
        "Your browser does not support secure image uploads. Please update your browser."
      );
    }

    const path =
      `${user.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(IMAGE_BUCKET)
      .getPublicUrl(path);

    if (!data?.publicUrl) {
      await supabase.storage
        .from(IMAGE_BUCKET)
        .remove([path]);

      throw new Error("Could not generate the public image URL.");
    }

    return {
      path,
      publicUrl: data.publicUrl,
    };
  };

  // Save artisan profile and product to Supabase.
  const saveListingToSupabase = async (listingStatus = "draft") => {
    if (busy) return;

    if (!user) {
      setStatus("Please sign in before saving your listing.");
      return;
    }

    const title =
      generated?.title?.trim() || form.productName.trim();

    if (!form.artisanName.trim()) {
      setStatus("Please enter your artisan name first.");
      return;
    }

    if (!title) {
      setStatus(
        "Please enter a product name or generate an AI listing."
      );
      return;
    }

    let numericPrice = null;

    if (form.price.trim()) {
      const parsedPrice = Number(form.price.trim());

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        setStatus(
          "Enter a valid price using numbers only, for example 1200."
        );
        return;
      }

      numericPrice = parsedPrice;
    }

    if (!["draft", "published"].includes(listingStatus)) {
      setStatus("Invalid listing status.");
      return;
    }

    setBusy(true);
    setStatus("");

    let uploadedImagePath = null;
    let savedProductSuccessfully = false;

    const previousImageUrl = currentImageUrl;

    try {
      // Update the artisan profile.
      const { data: profile, error: profileError } =
        await supabase
          .from("artisan_profiles")
          .update({
            artisan_name: form.artisanName.trim(),
            craft: form.craft.trim() || null,
            village: form.village.trim() || null,
            district: form.district.trim() || null,
            experience: form.experience.trim() || null,
            significance: form.significance.trim() || null,
            preferred_language: form.language,
            bio: form.story.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", user.id)
          .select("id")
          .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        throw new Error(
          "Your artisan profile was not found. Please check your artisan account setup."
        );
      }

      // Keep the existing image unless the artisan replaces or removes it.
      let savedImageUrl = removeCurrentImage
        ? null
        : currentImageUrl || null;

      // Upload a new image before saving the product row.
      if (selectedImage) {
        const uploaded = await uploadProductImage(selectedImage);

        uploadedImagePath = uploaded.path;
        savedImageUrl = uploaded.publicUrl;
      }

      const productPayload = {
        artisan_id: user.id,
        title,
        description:
          generated?.description?.trim() ||
          form.story.trim() ||
          form.process.trim() ||
          null,
        price: numericPrice,
        tags: Array.isArray(generated?.tags)
          ? generated.tags
          : [],
        image_url: savedImageUrl,
        status: listingStatus,
        updated_at: new Date().toISOString(),
      };

      let productResult;

      if (selectedProductId) {
        productResult = await supabase
          .from("products")
          .update(productPayload)
          .eq("id", selectedProductId)
          .eq("artisan_id", user.id)
          .select(PRODUCT_SELECT)
          .single();
      } else {
        productResult = await supabase
          .from("products")
          .insert(productPayload)
          .select(PRODUCT_SELECT)
          .single();
      }

      if (productResult.error) {
        throw productResult.error;
      }

      savedProductSuccessfully = true;

      setSelectedProductId(productResult.data.id);
      setCurrentImageUrl(savedImageUrl || "");
      setSelectedImage(null);
      setRemoveCurrentImage(false);

      // Delete the old image only after the database save succeeds.
      const previousImagePath = getProductImagePath(
        previousImageUrl,
        user.id
      );

      if (
        previousImagePath &&
        previousImageUrl !== savedImageUrl
      ) {
        const { error: deleteError } = await supabase.storage
          .from(IMAGE_BUCKET)
          .remove([previousImagePath]);

        if (deleteError) {
          console.error(
            "The previous image could not be deleted:",
            deleteError.message
          );
        }
      }

      // Refresh saved products.
      try {
        await refreshProducts();
      } catch (refreshError) {
        console.error("Could not refresh product list:", refreshError);
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));

      setStatus(
        listingStatus === "published"
          ? "Your product listing has been published!"
          : "Your product draft has been saved to your account."
      );
    } catch (error) {
      console.error("Supabase listing save failed:", error);

      // Remove a newly uploaded image if the database save failed.
      if (uploadedImagePath && !savedProductSuccessfully) {
        const { error: cleanupError } = await supabase.storage
          .from(IMAGE_BUCKET)
          .remove([uploadedImagePath]);

        if (cleanupError) {
          console.error(
            "Uploaded image cleanup failed:",
            cleanupError.message
          );
        }
      }

      setStatus(
        savedProductSuccessfully
          ? "Your listing was saved, but another update failed. Please refresh your listings."
          : error.message ||
            "Could not save your listing. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const saveDraft = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    saveListingToSupabase("draft");
  };

  // Generate a product listing using Adaption AI.
  const createListing = async () => {
    if (busy) return;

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

      setStatus(
        "AI draft generated. Please review every detail before using it."
      );
    } catch (error) {
      setStatus(
        error.message || "Could not generate the AI listing."
      );
    } finally {
      setBusy(false);
    }
  };

  // Browser-based voice recognition.
  const toggleRecording = () => {
    if (recording && recognitionRef.current) {
      setStatus("Finishing voice input...");
      recognitionRef.current.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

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

    recognition.lang =
      languageLocales[form.language] || "hi-IN";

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

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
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
        "not-allowed":
          "Microphone permission denied. Allow microphone access in your browser.",
        "service-not-allowed":
          "The browser speech recognition service is unavailable.",
        "no-speech":
          "No speech was detected. Please try again.",
        network:
          "Speech recognition network error. Check your internet connection.",
        "language-not-supported":
          "This browser does not support the selected language.",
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

      setStatus(
        "Could not start speech recognition. Please try again."
      );
    }
  };

  const displayedImage =
    imagePreviewUrl ||
    (!removeCurrentImage ? currentImageUrl : "");

  return (
    <main className="artisan-studio">
      <section className="studio-hero">
        <p className="studio-eyebrow">
          BHARATVERSE • ARTISAN TOOLS
        </p>

        <h1>Your craft. Your story. Your voice.</h1>

        <p>
          Build a digital profile for your craft and prepare
          a product story in your own words.
        </p>

        <span className="studio-local-note">
          Your form autosaves in this browser. Use Save draft
          to store it in your account.
        </span>
      </section>

      <div className="studio-layout">
        <form
          className="studio-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveDraft();
          }}
        >
          {/* About the artisan */}
          <section className="studio-section">
            <div className="studio-section-heading">
              <span>01</span>

              <div>
                <h2>About the artisan</h2>
                <p>Tell visitors who makes the craft.</p>
              </div>
            </div>

            <div className="studio-fields">
              <label>
                Artisan name
                <input
                  name="artisanName"
                  value={form.artisanName}
                  onChange={update}
                  placeholder="Your name"
                />
              </label>

              <label>
                Craft tradition
                <input
                  name="craft"
                  value={form.craft}
                  onChange={update}
                  placeholder="e.g. Chikankari embroidery"
                />
              </label>

              <label>
                Village / town
                <input
                  name="village"
                  value={form.village}
                  onChange={update}
                  placeholder="Your village or town"
                />
              </label>

              <label>
                District
                <input
                  name="district"
                  value={form.district}
                  onChange={update}
                  placeholder="Your district"
                />
              </label>

              <label>
                Years of experience
                <input
                  name="experience"
                  value={form.experience}
                  onChange={update}
                  placeholder="e.g. 15+ Years or Since 1998"
                />
              </label>

              <label className="studio-full">
                Cultural significance of your craft
                <textarea
                  name="significance"
                  value={form.significance}
                  onChange={update}
                  rows="4"
                  placeholder="Describe the cultural heritage, traditions and importance of your craft..."
                />
              </label>
            </div>
          </section>

          {/* About the product */}
          <section className="studio-section">
            <div className="studio-section-heading">
              <span>02</span>

              <div>
                <h2>About the product</h2>
                <p>
                  Share the details in the way you normally
                  describe your work.
                </p>
              </div>
            </div>

            <div className="studio-fields">
              <label>
                Product name
                <input
                  name="productName"
                  value={form.productName}
                  onChange={update}
                  placeholder="Name of your product"
                />
              </label>

              <label>
                Materials used
                <input
                  name="materials"
                  value={form.materials}
                  onChange={update}
                  placeholder="Fabric, wood, clay, natural dyes…"
                />
              </label>

              <label>
                Price (optional)
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={update}
                  placeholder="e.g. 1200"
                />
              </label>

              <label>
                Preferred story language
                <select
                  name="language"
                  value={form.language}
                  onChange={update}
                >
                  <option value="hi">Hindi</option>
                  <option value="en">English</option>
                  <option value="ur">Urdu</option>
                </select>
              </label>

              <label className="studio-full">
                Product image

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={busy}
                />

                <small>
                  JPEG, PNG or WebP. Maximum size: 5 MB.
                </small>

                {displayedImage && (
                  <div className="studio-image-preview">
                    <img
                      src={displayedImage}
                      alt="Product preview"
                    />

                    <button
                      type="button"
                      className="studio-button studio-button-secondary"
                      onClick={
                        imagePreviewUrl
                          ? clearSelectedImage
                          : markImageForRemoval
                      }
                      disabled={busy}
                    >
                      {imagePreviewUrl
                        ? "Cancel new image"
                        : "Remove image"}
                    </button>
                  </div>
                )}

                {removeCurrentImage && (
                  <p className="studio-image-removal-note">
                    The existing image will be removed when you save.
                  </p>
                )}
              </label>

              <label className="studio-full">
                How is it made?
                <textarea
                  name="process"
                  value={form.process}
                  onChange={update}
                  rows="3"
                  placeholder="Describe the steps, tools and techniques…"
                />
              </label>
            </div>
          </section>

          {/* Your story */}
          <section className="studio-section">
            <div className="studio-section-heading">
              <span>03</span>

              <div>
                <h2>Your story</h2>
                <p>
                  What should people know about the craft,
                  your family or your community?
                </p>
              </div>
            </div>

            <label className="studio-story-label">
              Tell your story

              <textarea
                name="story"
                value={form.story}
                onChange={update}
                rows="6"
                placeholder="Write in your preferred language. You can also record your story…"
              />
            </label>

            <div className="studio-actions">
              <button
                type="button"
                className="studio-button studio-button-secondary"
                onClick={toggleRecording}
                disabled={busy}
              >
                {recording
                  ? "Stop recording"
                  : "Record voice story"}
              </button>

              <button
                type="button"
                className="studio-button studio-button-secondary"
                onClick={saveDraft}
                disabled={busy}
              >
                {busy ? "Saving..." : "Save draft"}
              </button>

              <button
                type="button"
                className="studio-button studio-button-primary"
                onClick={createListing}
                disabled={busy}
              >
                {busy ? "Working..." : "Create AI listing"}
              </button>

              <button
                type="button"
                className="studio-button studio-button-primary"
                onClick={() => saveListingToSupabase("published")}
                disabled={busy}
              >
                {busy ? "Saving..." : "Publish listing"}
              </button>
            </div>

            {!isApiConfigured() && (
              <p className="studio-hint">
                AI tools are waiting for a backend URL.
                You can still complete and save your draft.
              </p>
            )}

            {status && (
              <p className="studio-status" role="status">
                {status}
              </p>
            )}
          </section>

          {/* My Listings */}
          <section className="studio-section">
            <div className="studio-section-heading">
              <span>04</span>

              <div>
                <h2>My Listings</h2>
                <p>
                  View and manage products saved in your account.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="studio-button studio-button-secondary"
              onClick={startNewListing}
              disabled={busy}
            >
              + Create new listing
            </button>

            {loadingProducts ? (
              <p>Loading your listings...</p>
            ) : products.length === 0 ? (
              <p>
                You haven't saved any products yet.
                Create your first listing above.
              </p>
            ) : (
              <div className="my-listings">
                {products.map((product) => (
                  <div className="listing-card" key={product.id}>
                    {product.image_url && (
                      <img
                        className="listing-card-image"
                        src={product.image_url}
                        alt={product.title}
                        loading="lazy"
                      />
                    )}

                    <div className="listing-card-info">
                      <h3>{product.title}</h3>

                      <p>
                        Price: ₹
                        {Number(
                          product.price || 0
                        ).toLocaleString("en-IN")}
                      </p>

                      <span
                        className={`listing-status ${product.status}`}
                      >
                        {product.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="studio-button studio-button-secondary"
                      onClick={() => openSavedProduct(product)}
                      disabled={busy}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </form>

        {/* Product preview */}
        <aside className="studio-preview">
          <p className="studio-eyebrow">PREVIEW</p>

          {displayedImage && (
            <img
              className="studio-preview-image"
              src={displayedImage}
              alt={form.productName || "Product preview"}
            />
          )}

          <h2>
            {generated?.title ||
              form.productName ||
              "Your product title"}
          </h2>

          <p>
            {generated?.description ||
              "Your reviewed product description will appear here after the AI service is connected."}
          </p>

          <div className="studio-preview-rule" />

          <dl>
            <div>
              <dt>Artisan</dt>
              <dd>{form.artisanName || "Not added yet"}</dd>
            </div>

            <div>
              <dt>Craft</dt>
              <dd>{form.craft || "Not added yet"}</dd>
            </div>

            <div>
              <dt>Location</dt>
              <dd>
                {[
                  form.village,
                  form.district,
                ].filter(Boolean).join(", ") || "Not added yet"}
              </dd>
            </div>

            <div>
              <dt>Materials</dt>
              <dd>{form.materials || "Not added yet"}</dd>
            </div>

            {form.price && (
              <div>
                <dt>Price</dt>
                <dd>
                  ₹{Number(form.price).toLocaleString("en-IN")}
                </dd>
              </div>
            )}
          </dl>

          {generated?.tags?.length > 0 && (
            <div className="studio-tags">
              {generated.tags.map((tag, index) => (
                <span key={`${tag}-${index}`}>{tag}</span>
              ))}
            </div>
          )}

          <p className="studio-review-note">
            This is a draft, not a verified authenticity
            certificate or a published listing. Check names,
            techniques, origin and translations before sharing.
          </p>
        </aside>
      </div>
    </main>
  );
}
