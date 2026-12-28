// import { Link, useNavigate } from "react-router-dom";
// import "./Signup.css";

// export default function Signup() {
//   const navigate = useNavigate();

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     // Prototype signup
//     navigate("/Home");
//   };

//   return (
//     <main className="auth-page">

//       <div className="auth-card">

//         <div className="auth-header">
//           <p className="auth-label">
//             JOIN BHARATVERSE
//           </p>

//           <h1>
//             Start your <span>journey.</span>
//           </h1>

//           <p>
//             Create your account and start discovering
//             India's hidden stories and places.
//           </p>
//         </div>


//         <form
//           className="auth-form"
//           onSubmit={handleSubmit}
//         >

//           <div className="form-group">
//             <label htmlFor="name">
//               Full Name
//             </label>

//             <input
//               id="name"
//               type="text"
//               placeholder="Enter your name"
//               required
//             />
//           </div>


//           <div className="form-group">
//             <label htmlFor="email">
//               Email
//             </label>

//             <input
//               id="email"
//               type="email"
//               placeholder="Enter your email"
//               required
//             />
//           </div>


//           <div className="form-group">
//             <label htmlFor="password">
//               Password
//             </label>

//             <input
//               id="password"
//               type="password"
//               placeholder="Create a password"
//               minLength="6"
//               required
//             />
//           </div>


//           <div className="form-group">
//             <label htmlFor="confirmPassword">
//               Confirm Password
//             </label>

//             <input
//               id="confirmPassword"
//               type="password"
//               placeholder="Confirm your password"
//               minLength="6"
//               required
//             />
//           </div>


//           <button
//             type="submit"
//             className="auth-submit"
//           >
//             Create Account →
//           </button>

//         </form>


//         <div className="auth-divider">
//           <span>OR</span>
//         </div>


//         <p className="auth-switch">
//           Already have an account?

//           <Link to="/">
//             Login
//           </Link>
//         </p>


//         <Link
//           to="/"
//           className="auth-back"
//         >
//           ← Back to BharatVerse
//         </Link>

//       </div>

//     </main>
//   );
// }









import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import "./Signup.css";

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState("explorer");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            account_type: accountType,
          },
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        navigate(
          accountType === "artisan"
            ? "/artisan-studio"
            : "/explore",
          { replace: true }
        );
      } else {
        setSuccessMessage(
          "Your account has been created. Please check your email and click the verification link before logging in."
        );
      }
    } catch (error) {
      setErrorMessage(
        error.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <p className="auth-label">JOIN BHARATVERSE</p>

          <h1>
            Start your <span>journey.</span>
          </h1>

          <p>
            Create your account and start discovering
            India's hidden stories, artisans and places.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              placeholder="Enter your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="accountType">I want to join as</label>
            <select
              id="accountType"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              required
            >
              <option value="explorer">Explorer / Buyer</option>
              <option value="artisan">Artisan / Seller</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          {errorMessage && (
            <p className="auth-message auth-error" role="alert">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p className="auth-message auth-success" role="status">
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Account →"}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="auth-back">
          Back to BharatVerse
        </Link>
      </div>
    </main>
  );
}
