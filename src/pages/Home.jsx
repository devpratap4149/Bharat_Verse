// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { supabase } from "../services/supabase";
// import "./Home.css";
// import heroImage from "../assets/hero-fort.png";

// export default function Home() {
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState("");
//   const [messageType, setMessageType] = useState("error");
//   const [mode, setMode] = useState("login");

//   const showMessage = (text, type = "error") => {
//     setMessage(text);
//     setMessageType(type);
//   };

//   const handleLogin = async (event) => {
//     event.preventDefault();

//     setMessage("");
//     setLoading(true);

//     try {
//       const { data, error } = await supabase.auth.signInWithPassword({
//         email: email.trim(),
//         password,
//       });

//       if (error) {
//         showMessage(error.message);
//         return;
//       }

//       const accountType = data.user?.user_metadata?.account_type;

//       if (accountType === "artisan") {
//         navigate("/artisan-studio", { replace: true });
//       } else {
//         navigate("/explore", { replace: true });
//       }
//     } catch (error) {
//       showMessage(
//         error.message || "Something went wrong. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePasswordRecovery = async (event) => {
//     event.preventDefault();

//     setMessage("");

//     if (!email.trim()) {
//       showMessage("Please enter your registered email address.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const { error } = await supabase.auth.resetPasswordForEmail(
//         email.trim(),
//         {
//           redirectTo: `${window.location.origin}/reset-password`,
//         }
//       );

//       if (error) {
//         showMessage(error.message);
//         return;
//       }

//       showMessage(
//         "If an account exists for this email, a password reset link will be sent. Please check your inbox and spam folder.",
//         "success"
//       );
//     } catch (error) {
//       showMessage(
//         error.message || "Could not send the recovery email. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const returnToLogin = () => {
//     setMode("login");
//     setMessage("");
//     setPassword("");
//   };

//   return (
//     <section
//       className="hero"
//       style={{ backgroundImage: `url(${heroImage})` }}
//     >
//       {/* LEFT SIDE — BHARATVERSE CONTENT */}

//       <div className="hero-content">
//         <p className="hero-tag">
//           DISCOVER THE INDIA YOU HAVEN'T SEEN
//         </p>

//         <h1>BharatVerse</h1>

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

//       {/* RIGHT SIDE — EXISTING LIQUID GLASS PANEL */}

//       <div className="home-login-panel">
//         <div className="home-login-header">
//           <span className="login-badge">
//             BHARATVERSE
//           </span>

//           <h2>
//             {mode === "login" ? "Welcome Back" : "Reset Password"}
//           </h2>

//           <p>
//             {mode === "login"
//               ? "Login to continue your journey through hidden India."
//               : "Enter your registered email address to receive a password reset link."}
//           </p>
//         </div>

//         {/* LOGIN FORM */}

//         {mode === "login" && (
//           <form
//             className="home-login-form"
//             onSubmit={handleLogin}
//           >
//             <div className="login-input-group">
//               <label htmlFor="home-login-email">
//                 Email
//               </label>

//               <input
//                 id="home-login-email"
//                 type="email"
//                 placeholder="Enter your email"
//                 value={email}
//                 onChange={(event) => setEmail(event.target.value)}
//                 autoComplete="email"
//                 required
//               />
//             </div>

//             <div className="login-input-group">
//               <label htmlFor="home-login-password">
//                 Password
//               </label>

//               <input
//                 id="home-login-password"
//                 type="password"
//                 placeholder="Enter your password"
//                 value={password}
//                 onChange={(event) => setPassword(event.target.value)}
//                 autoComplete="current-password"
//                 required
//               />
//             </div>

//             <div className="login-options">
//               <label>
//                 <input type="checkbox" />
//                 Remember me
//               </label>

//               <button
//                 type="button"
//                 onClick={() => {
//                   setMode("recovery");
//                   setMessage("");
//                 }}
//               >
//                 Forgot Password?
//               </button>
//             </div>

//             {message && (
//               <p
//                 role="alert"
//                 className={`home-auth-message ${messageType}`}
//               >
//                 {message}
//               </p>
//             )}

//             <button
//               type="submit"
//               className="home-login-btn"
//               disabled={loading}
//             >
//               {loading ? "Signing in..." : "Login"}
//             </button>
//           </form>
//         )}

//         {/* PASSWORD RECOVERY FORM */}

//         {mode === "recovery" && (
//           <form
//             className="home-login-form"
//             onSubmit={handlePasswordRecovery}
//           >
//             <div className="login-input-group">
//               <label htmlFor="recovery-email">
//                 Registered Email
//               </label>

//               <input
//                 id="recovery-email"
//                 type="email"
//                 placeholder="Enter your registered email"
//                 value={email}
//                 onChange={(event) => setEmail(event.target.value)}
//                 autoComplete="email"
//                 required
//               />
//             </div>

//             {message && (
//               <p
//                 role={messageType === "error" ? "alert" : "status"}
//                 className={`home-auth-message ${messageType}`}
//               >
//                 {message}
//               </p>
//             )}

//             <button
//               type="submit"
//               className="home-login-btn"
//               disabled={loading}
//             >
//               {loading ? "Sending link..." : "Send Reset Link"}
//             </button>

//             <button
//               type="button"
//               className="recovery-back-btn"
//               onClick={returnToLogin}
//               disabled={loading}
//             >
//               Back to Login
//             </button>
//           </form>
//         )}

//         {/* LOGIN-ONLY OPTIONS */}

//         {mode === "login" && (
//           <>
//             <div className="home-login-divider">
//               <span>OR</span>
//             </div>

//             <button
//               type="button"
//               className="guest-login-btn"
//               onClick={() => navigate("/explore")}
//             >
//               Continue as Guest
//             </button>

//             <p className="home-signup">
//               Don't have an account?

//               <button
//                 type="button"
//                 onClick={() => navigate("/signup")}
//               >
//                 Sign Up
//               </button>
//             </p>
//           </>
//         )}
//       </div>
//     </section>
//   );
// }














import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import TurnstileVerification from "../components/TurnstileVerification";
import "./Home.css";
import heroImage from "../assets/hero-fort.png";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();

export default function Home() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [mode, setMode] = useState("login");

  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaWidgetKey, setCaptchaWidgetKey] = useState(0);

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const resetCaptcha = () => {
    setCaptchaToken("");
    setCaptchaWidgetKey((previous) => previous + 1);
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!TURNSTILE_SITE_KEY) {
      showMessage("Security verification is not configured.");
      return;
    }

    if (!captchaToken) {
      showMessage("Please complete the security verification.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
        options: {
          captchaToken,
        },
      });

      if (error) {
        showMessage(error.message);
        return;
      }

      const accountType = data.user?.user_metadata?.account_type;

      if (accountType === "artisan") {
        navigate("/artisan-studio", { replace: true });
      } else {
        navigate("/explore", { replace: true });
      }
    } catch (error) {
      showMessage(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      resetCaptcha();
      setLoading(false);
    }
  };

  const handlePasswordRecovery = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!email.trim()) {
      showMessage("Please enter your registered email address.");
      return;
    }

    if (!TURNSTILE_SITE_KEY) {
      showMessage("Security verification is not configured.");
      return;
    }

    if (!captchaToken) {
      showMessage("Please complete the security verification.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
          captchaToken,
        }
      );

      if (error) {
        showMessage(error.message);
        return;
      }

      showMessage(
        "If an account exists for this email, a password reset link will be sent. Please check your inbox and spam folder.",
        "success"
      );
    } catch (error) {
      showMessage(
        error.message || "Could not send the recovery email. Please try again."
      );
    } finally {
      resetCaptcha();
      setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setMessage("");
    setPassword("");
    resetCaptcha();
  };

  const returnToLogin = () => {
    switchMode("login");
  };

  return (
    <section
      className="hero"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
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

      <div className="home-login-panel">
        <div className="home-login-header">
          <span className="login-badge">
            BHARATVERSE
          </span>

          <h2>
            {mode === "login" ? "Welcome Back" : "Reset Password"}
          </h2>

          <p>
            {mode === "login"
              ? "Login to continue your journey through hidden India."
              : "Enter your registered email address to receive a password reset link."}
          </p>
        </div>

        {mode === "login" && (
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
                onClick={() => switchMode("recovery")}
              >
                Forgot Password?
              </button>
            </div>

            <TurnstileVerification
              key={`login-${captchaWidgetKey}`}
              onTokenChange={setCaptchaToken}
            />

            {message && (
              <p
                role="alert"
                className={`home-auth-message ${messageType}`}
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
        )}

        {mode === "recovery" && (
          <form
            className="home-login-form"
            onSubmit={handlePasswordRecovery}
          >
            <div className="login-input-group">
              <label htmlFor="recovery-email">
                Registered Email
              </label>

              <input
                id="recovery-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <TurnstileVerification
              key={`recovery-${captchaWidgetKey}`}
              onTokenChange={setCaptchaToken}
            />

            {message && (
              <p
                role={messageType === "error" ? "alert" : "status"}
                className={`home-auth-message ${messageType}`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="home-login-btn"
              disabled={loading}
            >
              {loading ? "Sending link..." : "Send Reset Link"}
            </button>

            <button
              type="button"
              className="recovery-back-btn"
              onClick={returnToLogin}
              disabled={loading}
            >
              Back to Login
            </button>
          </form>
        )}

        {mode === "login" && (
          <>
            <div className="home-login-divider">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="guest-login-btn"
              onClick={() => navigate("/explore")}
            >
              Continue as Guest
            </button>

            <p className="home-signup">
              Don't have an account?

              <button
                type="button"
                onClick={() => navigate("/signup")}
              >
                Sign Up
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
