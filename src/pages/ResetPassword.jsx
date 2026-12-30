
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import "./Home.css";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [checkingSession, setCheckingSession] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkRecoverySession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!mounted) return;

        if (error || !data.session) {
          setValidSession(false);
        } else {
          setValidSession(true);
        }
      } catch {
        if (mounted) {
          setValidSession(false);
        }
      } finally {
        if (mounted) {
          setCheckingSession(false);
        }
      }
    };

    checkRecoverySession();

    return () => {
      mounted = false;
    };
  }, []);

  const handlePasswordUpdate = async (event) => {
    event.preventDefault();

    setMessage("");
    setSuccess(false);

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setSuccess(true);
      setMessage(
        "Your password has been updated successfully. Please log in with your new password."
      );

      setPassword("");
      setConfirmPassword("");

      const { error: signOutError } = await supabase.auth.signOut();

      if (signOutError) {
        setMessage(
          "Your password was updated, but automatic sign-out failed. Please return to the homepage and log in again."
        );
      }
    } catch (error) {
      setMessage(
        error.message || "Could not update your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <main className="reset-password-page">
        <div className="reset-password-card">
          <h2>Verifying Reset Link</h2>
          <p>Please wait while we verify your recovery session.</p>
        </div>
      </main>
    );
  }

  if (!validSession) {
    return (
      <main className="reset-password-page">
        <div className="reset-password-card">
          <span className="login-badge">BHARATVERSE</span>

          <h2>Reset Link Invalid</h2>

          <p>
            This password reset link may have expired or already been used.
            Please request a new recovery email.
          </p>

          <button
            type="button"
            className="home-login-btn"
            onClick={() => navigate("/", { replace: true })}
          >
            Return to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="reset-password-page">
      <div className="reset-password-card">
        <span className="login-badge">BHARATVERSE</span>

        <h2>Choose a New Password</h2>

        <p>
          Create a new password for your BharatVerse account.
        </p>

        <form
          className="home-login-form"
          onSubmit={handlePasswordUpdate}
        >
          <div className="login-input-group">
            <label htmlFor="new-password">
              New Password
            </label>

            <input
              id="new-password"
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              disabled={success}
            />
          </div>

          <div className="login-input-group">
            <label htmlFor="confirm-new-password">
              Confirm New Password
            </label>

            <input
              id="confirm-new-password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              disabled={success}
            />
          </div>

          {message && (
            <p
              role={success ? "status" : "alert"}
              className={`home-auth-message ${success ? "success" : "error"}`}
            >
              {message}
            </p>
          )}

          {success ? (
            <button
              type="button"
              className="home-login-btn"
              onClick={() => navigate("/", { replace: true })}
            >
              Go to Login
            </button>
          ) : (
            <button
              type="submit"
              className="home-login-btn"
              disabled={loading}
            >
              {loading ? "Updating Password..." : "Update Password"}
            </button>
          )}
        </form>
      </div>
    </main>
  );
}
