
// import { useNavigate } from "react-router-dom";
// import "./Home.css";
// import heroImage from "../assets/hero-fort.png";

// export default function Home() {
//   const navigate = useNavigate();

//   return (
//     <section
//       className="hero"
//       style={{ backgroundImage: `url(${heroImage})` }}
//     >

//       {/* =========================================
//           LEFT SIDE — BHARATVERSE CONTENT
//       ========================================= */}

//       <div className="hero-content">

//         <p className="hero-tag">
//           DISCOVER THE INDIA YOU HAVEN'T SEEN
//         </p>

//         <h1>
//           BharatVerse
//         </h1>

//         <p className="hero-tagline">
//           Trend Se Pehle Discover Karo.
//         </p>

//         <p className="hero-description">
//           Explore India's hidden heritage, forgotten stories,
//           local artisans and cultural experiences beyond the
//           usual tourist destinations.
//         </p>

//         <div className="hero-buttons">

//           <button
//             type="button"
//             className="primary-btn"
//             onClick={() => navigate("/explore")}
//           >
//             Explore Hidden India
//           </button>

//           <button
//             type="button"
//             className="secondary-btn"
//             onClick={() => navigate("/ai-guide")}
//           >
//             Meet the AI Guide
//           </button>

//         </div>

//       </div>


//       {/* =========================================
//           RIGHT SIDE — LIQUID GLASS LOGIN
//       ========================================= */}

//       <div className="home-login-panel">

//         {/* LOGIN HEADER */}

//         <div className="home-login-header">

//           <span className="login-badge">
//             BHARATVERSE
//           </span>

//           <h2>
//             Welcome Back
//           </h2>

//           <p>
//             Login to continue your journey through hidden India.
//           </p>

//         </div>


//         {/* LOGIN FORM */}

//         <form className="home-login-form">

//           {/* EMAIL */}

//           <div className="login-input-group">

//             <label>
//               Email
//             </label>

//             <input
//               type="email"
//               placeholder="Enter your email"
//               required
//             />

//           </div>


//           {/* PASSWORD */}

//           <div className="login-input-group">

//             <label>
//               Password
//             </label>

//             <input
//               type="password"
//               placeholder="Enter your password"
//               required
//             />

//           </div>


//           {/* OPTIONS */}

//           <div className="login-options">

//             <label>

//               <input
//                 type="checkbox"
//               />

//               Remember me

//             </label>


//             <button
//               type="button"
//             >
//               Forgot Password?
//             </button>

//           </div>


//           {/* LOGIN BUTTON */}

//           <button
//             type="submit"
//             className="home-login-btn"
//           >
//             Login
//           </button>

//         </form>


//         {/* DIVIDER */}

//         <div className="home-login-divider">

//           <span>
//             OR
//           </span>

//         </div>


//         {/* GUEST LOGIN */}

//         <button
//           type="button"
//           className="guest-login-btn"
//           onClick={() => navigate("/explore")}
//         >
//           Continue as Guest
//         </button>


//         {/* SIGN UP */}

//         <p className="home-signup">

//           Don't have an account?

//           <button
//             type="button"
//             onClick={() => navigate("/signup")}
//           >
//             Sign Up
//           </button>

//         </p>

//       </div>

//     </section>
//   );
// }






import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import "./Home.css";
import heroImage from "../assets/hero-fort.png";

export default function Home() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      const accountType = data.user?.user_metadata?.account_type;

      if (accountType === "artisan") {
        navigate("/artisan-studio", { replace: true });
      } else {
        navigate("/explore", { replace: true });
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="hero"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      {/* LEFT SIDE — BHARATVERSE CONTENT */}

      <div className="hero-content">
        <p className="hero-tag">
          DISCOVER THE INDIA YOU HAVEN'T SEEN
        </p>

        <h1>BharatVerse</h1>

        <p className="hero-tagline">
          Trend Se Pehle Discover Karo.
        </p>

        <p className="hero-description">
          Explore India's hidden heritage, forgotten stories,
          local artisans and cultural experiences beyond the
          usual tourist destinations.
        </p>

        <div className="hero-buttons">
          <button
            type="button"
            className="primary-btn"
            onClick={() => navigate("/explore")}
          >
            Explore Hidden India
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate("/ai-guide")}
          >
            Meet the AI Guide
          </button>
        </div>
      </div>

      {/* RIGHT SIDE — EXISTING LIQUID GLASS LOGIN */}

      <div className="home-login-panel">
        <div className="home-login-header">
          <span className="login-badge">
            BHARATVERSE
          </span>

          <h2>Welcome Back</h2>

          <p>
            Login to continue your journey through hidden India.
          </p>
        </div>

        {/* LOGIN FORM */}

        <form
          className="home-login-form"
          onSubmit={handleLogin}
        >
          <div className="login-input-group">
            <label htmlFor="home-login-email">
              Email
            </label>

            <input
              id="home-login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-input-group">
            <label htmlFor="home-login-password">
              Password
            </label>

            <input
              id="home-login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="login-options">
            <label>
              <input type="checkbox" />
              Remember me
            </label>

            <button
              type="button"
              onClick={() =>
                setMessage(
                  "Password recovery is not configured yet."
                )
              }
            >
              Forgot Password?
            </button>
          </div>

          {message && (
            <p
              role="alert"
              style={{
                color: "#ffb4a9",
                fontSize: "13px",
                margin: "10px 0",
                overflowWrap: "anywhere",
              }}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="home-login-btn"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* DIVIDER */}

        <div className="home-login-divider">
          <span>OR</span>
        </div>

        {/* GUEST LOGIN */}

        <button
          type="button"
          className="guest-login-btn"
          onClick={() => navigate("/explore")}
        >
          Continue as Guest
        </button>

        {/* SIGN UP */}

        <p className="home-signup">
          Don't have an account?

          <button
            type="button"
            onClick={() => navigate("/signup")}
          >
            Sign Up
          </button>
        </p>
      </div>
    </section>
  );
}
