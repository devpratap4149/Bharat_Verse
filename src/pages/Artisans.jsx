import { useEffect, useState } from "react";
import artisans from "../data/artisans";
import { supabase } from "../services/supabase";
import "./Artisans.css";
import ArtisanCard from "../components/ArtisanCard";

export default function Artisans() {
  const [search, setSearch] = useState("");
  const [registeredArtisans, setRegisteredArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRegisteredArtisans() {
      try {
        setLoading(true);
        setError("");

        const [profilesResult, productsResult] = await Promise.all([
          supabase
            .from("artisan_profiles")
            .select(
              "id, artisan_name, craft, village, district, state, bio, experience, significance"
            ),

          supabase
            .from("products")
            .select("artisan_id, image_url, created_at, updated_at")
            .eq("status", "published")
            .order("updated_at", { ascending: false })
            .order("created_at", { ascending: false }),
        ]);

        if (profilesResult.error) throw profilesResult.error;
        if (productsResult.error) throw productsResult.error;

        const profiles = profilesResult.data || [];
        const publishedProducts = productsResult.data || [];

        // Find the latest published product and latest available image
        // for each artisan.
        const productMap = new Map();
        const imageMap = new Map();

        publishedProducts.forEach((product) => {
          if (!productMap.has(product.artisan_id)) {
            productMap.set(product.artisan_id, product);
          }

          if (
            product.image_url &&
            !imageMap.has(product.artisan_id)
          ) {
            imageMap.set(product.artisan_id, product.image_url);
          }
        });

        const dynamicArtisans = profiles
          .filter((profile) => productMap.has(profile.id))
          .map((profile) => ({
            id: profile.id,
            name: profile.artisan_name || "BharatVerse Artisan",
            craft: profile.craft || "Traditional Craft",
            city: [
              profile.village,
              profile.district,
              profile.state,
            ]
              .filter(Boolean)
              .join(", ") || "India",

            // Read these values directly from the Supabase profile.
            experience: profile.experience || "",
            significance: profile.significance || "",

            image:
              imageMap.get(profile.id) ||
              "https://placehold.co/600x400?text=Artisan+Product",

            speciality: profile.craft || "Traditional Indian Craft",

            description:
              profile.bio ||
              "An artisan preserving India's traditional craftsmanship.",
          }));

        if (active) {
          setRegisteredArtisans(dynamicArtisans);
        }
      } catch (err) {
        console.error("Could not load registered artisans:", err);

        if (active) {
          setError(
            "Registered artisans could not be loaded. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRegisteredArtisans();

    return () => {
      active = false;
    };
  }, []);

  const allArtisans = [...artisans, ...registeredArtisans];

  const filteredArtisans = allArtisans.filter((artisan) => {
    const text = search.toLowerCase();

    return (
      artisan.name.toLowerCase().includes(text) ||
      artisan.craft.toLowerCase().includes(text) ||
      artisan.city.toLowerCase().includes(text)
    );
  });

  return (
    <main className="artisans-page">
      <section className="artisans-header">
        <p>LIVING HERITAGE OF INDIA</p>

        <h1>Meet the Makers</h1>

        <p>
          Discover the people and traditional crafts
          that keep India's living heritage alive.
        </p>
      </section>

      <section className="artisans-content">
        <input
          type="text"
          placeholder="Search artisans, crafts or cities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <h2>Stories Behind the Craft</h2>

        {loading && <p>Loading registered artisans...</p>}

        {error && <p role="alert">{error}</p>}

        <div className="artisans-grid">
          {filteredArtisans.map((artisan) => (
            <ArtisanCard
              key={artisan.id}
              artisan={artisan}
            />
          ))}
        </div>

        {!loading && filteredArtisans.length === 0 && (
          <p>No artisans found matching your search.</p>
        )}
      </section>
    </main>
  );
}
