import { useState } from "react";
import { isEmail, saveNewsletter } from "../lib/integrations";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function onSubmit(event) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!isEmail(value)) {
      setError("Enter a valid email address.");
      setStatus("");
      return;
    }
    const result = saveNewsletter(value);
    setError("");
    setStatus(
      result.duplicate
        ? "This address is already noted on this device. Mailing delivery is not connected yet."
        : "Noted on this device. Mailing delivery will start when the newsletter service is connected."
    );
    setEmail("");
  }

  return (
    <section className="newsletter" id="newsletter">
      <div className="wrap newsletter-grid">
        <div>
          <p className="eyebrow on-dark">The letter</p>
          <h2>Stay connected to the goodness of nature.</h2>
          <p>A short note, now and then, on ingredients and the company. No list is being sent anywhere yet.</p>
        </div>
        <form onSubmit={onSubmit} noValidate>
          <label htmlFor="news-email">Email address</label>
          <div className="news-row">
            <input
              id="news-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={error ? "true" : "false"}
              aria-describedby={error ? "news-error" : "news-hint"}
              placeholder="you@example.com"
            />
            <button className="btn btn-cream" type="submit">
              Subscribe
            </button>
          </div>
          <p id="news-hint" className="hint">
            The address stays in this browser until a mailing service is connected.
          </p>
          {error ? (
            <p id="news-error" className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          {status ? (
            <p className="form-ok" role="status">
              {status}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
