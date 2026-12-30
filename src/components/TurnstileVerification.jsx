
import { Turnstile } from "@marsidev/react-turnstile";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();

export default function TurnstileVerification({ onTokenChange }) {
  if (!SITE_KEY) {
    return (
      <p role="alert" className="auth-message auth-error">
        Security verification is not configured. Please contact support.
      </p>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        width: "100%",
        margin: "14px 0",
      }}
    >
      <Turnstile
        siteKey={SITE_KEY}
        onSuccess={(token) => onTokenChange(token)}
        onExpire={() => onTokenChange("")}
        onError={() => onTokenChange("")}
      />
    </div>
  );
}
