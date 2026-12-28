// import { Link, useParams } from "react-router-dom";
// import artisans from "../data/artisans";
// import "./ArtisanDetails.css";

// export default function ArtisanDetails() {
//   const { id } = useParams();

//   const artisan = artisans.find(
//     (item) => item.id === Number(id)
//   );

//   if (!artisan) {
//     return (
//       <main className="artisan-not-found">
//         <h1>Artisan not found</h1>

//         <p>
//           We couldn't find this artisan in BharatVerse.
//         </p>

//         <Link to="/artisans">
//           ← Back to Artisans
//         </Link>
//       </main>
//     );
//   }

//   return (
//     <main className="artisan-details-page">

//       {/* =================================
//           HERO
//       ================================= */}

//       <section
//         className="artisan-details-hero"
//         style={{
//           backgroundImage: `url(${artisan.image})`,
//         }}
//       >

//         <div className="artisan-details-overlay"></div>

//         <div className="artisan-details-hero-content">

//           <Link
//             to="/artisans"
//             className="back-artisans"
//           >
//             ← Back to Artisans
//           </Link>

//           <p className="artisan-details-craft">
//             {artisan.craft}
//           </p>

//           <h1>
//             {artisan.name}
//           </h1>

//           <p className="artisan-details-location">
//             📍 {artisan.city}
//           </p>

//         </div>

//       </section>


//       {/* =================================
//           CONTENT
//       ================================= */}

//       <section className="artisan-details-content">

//         {/* INTRO */}

//         <div className="artisan-details-intro">

//           <div>

//             <span>
//               CRAFT SPECIALITY
//             </span>

//             <h2>
//               {artisan.speciality}
//             </h2>

//           </div>


//           <div className="artisan-experience-box">

//             <strong>
//               {artisan.experience}
//             </strong>

//             <small>
//               of experience
//             </small>

//           </div>

//         </div>


//         {/* =================================
//             STORY
//         ================================= */}

//         <section className="artisan-story-section">

//           <p className="section-label">
//             THE STORY
//           </p>

//           <h2>
//             A craft shaped by generations
//           </h2>

//           <p>
//             {artisan.story}
//           </p>

//         </section>


//         {/* =================================
//             PROCESS
//         ================================= */}

//         <section className="artisan-story-section">

//           <p className="section-label">
//             THE CRAFT
//           </p>

//           <h2>
//             How the craft comes to life
//           </h2>

//           <p>
//             {artisan.process}
//           </p>

//         </section>


//         {/* =================================
//             SIGNIFICANCE
//         ================================= */}

//         <section className="artisan-significance">

//           <p className="section-label">
//             CULTURAL SIGNIFICANCE
//           </p>

//           <p>
//             {artisan.significance}
//           </p>

//         </section>


//         {/* =================================
//             BOTTOM LINK
//         ================================= */}

//         <Link
//           to="/artisans"
//           className="back-artisans-bottom"
//         >
//           ← Discover more artisans
//         </Link>

//       </section>

//     </main>
//   );
// }




















import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import artisans from "../data/artisans";
import { supabase } from "../services/supabase";
import "./ArtisanDetails.css";

export default function ArtisanDetails() {
  const { id } = useParams();

  const staticArtisan = artisans.find(
    (item) => String(item.id) === id
  );

  const [artisan, setArtisan] = useState(staticArtisan || null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(!staticArtisan);
  const [error, setError] = useState("");

  useEffect(() => {
    if (staticArtisan) {
      setArtisan(staticArtisan);
      setProducts([]);
      setLoading(false);
      setError("");
      return;
    }

    let active = true;

    async function loadRegisteredArtisan() {
      try {
        setLoading(true);
        setError("");

        const [profileResult, productsResult] = await Promise.all([
          supabase
            .from("artisan_profiles")
            .select(
              "id, artisan_name, craft, village, district, state, bio"
            )
            .eq("id", id)
            .maybeSingle(),

          supabase
            .from("products")
            .select(
              "id, title, description, price, tags, image_url, created_at"
            )
            .eq("artisan_id", id)
            .eq("status", "published")
            .order("created_at", { ascending: false }),
        ]);

        if (profileResult.error) throw profileResult.error;
        if (productsResult.error) throw productsResult.error;

        if (!profileResult.data) {
          if (active) setArtisan(null);
          return;
        }

        const profile = profileResult.data;
        const publishedProducts = productsResult.data || [];

        if (publishedProducts.length === 0) {
          if (active) {
            setArtisan(null);
            setProducts([]);
          }
          return;
        }

        const firstImage = publishedProducts.find(
          (product) => product.image_url
        )?.image_url;

        const location = [
          profile.village,
          profile.district,
          profile.state,
        ]
          .filter(Boolean)
          .join(", ");

        if (active) {
          setArtisan({
            id: profile.id,
            name: profile.artisan_name || "BharatVerse Artisan",
            craft: profile.craft || "Traditional Craft",
            city: location || "India",
            image: firstImage || artisans[0].image,
            speciality: profile.craft || "Traditional Indian Craft",
            experience: null,
            story:
              profile.bio ||
              "This artisan is preserving traditional Indian craftsmanship through handmade work.",
            process:
              "The artisan's detailed making process has not yet been added to their profile.",
            significance:
              "Traditional crafts preserve local knowledge, cultural identity and artistic heritage.",
          });

          setProducts(publishedProducts);
        }
      } catch (err) {
        console.error("Could not load artisan details:", err);

        if (active) {
          setError("Could not load this artisan's profile. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRegisteredArtisan();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="artisan-not-found">
        <p>Loading artisan profile...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="artisan-not-found">
        <h1>Unable to load profile</h1>
        <p>{error}</p>
        <Link to="/artisans">← Back to Artisans</Link>
      </main>
    );
  }

  if (!artisan) {
    return (
      <main className="artisan-not-found">
        <h1>Artisan not found</h1>
        <p>
          We couldn't find this artisan or their published products.
        </p>
        <Link to="/artisans">← Back to Artisans</Link>
      </main>
    );
  }

  return (
    <main className="artisan-details-page">
      <section
        className="artisan-details-hero"
        style={{
          backgroundImage: `url(${artisan.image})`,
        }}
      >
        <div className="artisan-details-overlay"></div>

        <div className="artisan-details-hero-content">
          <Link to="/artisans" className="back-artisans">
            ← Back to Artisans
          </Link>

          <p className="artisan-details-craft">
            {artisan.craft}
          </p>

          <h1>{artisan.name}</h1>

          <p className="artisan-details-location">
            📍 {artisan.city}
          </p>
        </div>
      </section>

      <section className="artisan-details-content">
        <div className="artisan-details-intro">
          <div>
            <span>CRAFT SPECIALITY</span>
            <h2>{artisan.speciality}</h2>
          </div>

          {artisan.experience && (
            <div className="artisan-experience-box">
              <strong>{artisan.experience}</strong>
              <small>of experience</small>
            </div>
          )}
        </div>

        <section className="artisan-story-section">
          <p className="section-label">THE STORY</p>
          <h2>A craft shaped by generations</h2>
          <p>{artisan.story}</p>
        </section>

        <section className="artisan-story-section">
          <p className="section-label">THE CRAFT</p>
          <h2>How the craft comes to life</h2>
          <p>{artisan.process}</p>
        </section>

        <section className="artisan-significance">
          <p className="section-label">CULTURAL SIGNIFICANCE</p>
          <p>{artisan.significance}</p>
        </section>

        {products.length > 0 && (
          <section className="artisan-story-section">
            <p className="section-label">AVAILABLE WORKS</p>
            <h2>Products by {artisan.name}</h2>

            <div className="artisans-grid">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="artisan-card"
                >
                  {product.image_url && (
                    <div className="artisan-image">
                      <img
                        src={product.image_url}
                        alt={product.title}
                      />
                    </div>
                  )}

                  <div className="artisan-card-content">
                    <h3>{product.title}</h3>

                    <p className="artisan-description">
                      {product.description}
                    </p>

                    {product.price != null && (
                      <p className="artisan-craft">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <Link
          to="/artisans"
          className="back-artisans-bottom"
        >
          ← Discover more artisans
        </Link>
      </section>
    </main>
  );
}
