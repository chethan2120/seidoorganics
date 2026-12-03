import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { footerVisit } from "../data/site";
import { useBusiness } from "../context/SettingsContext";
import { isEmail, saveNewsletter } from "../lib/integrations";

const MARK = ["S", "E", "I", "D", "O"];

function FooterMark() {
  const ref = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLive(true);
      return;
    }
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setLive(true);
        watcher.disconnect();
      },
      { threshold: 0.55 }
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  return (
    <p className={live ? "footer-mark is-live" : "footer-mark"} ref={ref} aria-hidden="true">
      {MARK.map((letter, index) => (
        <span key={letter} style={{ "--i": index }}>{letter}</span>
      ))}
    </p>
  );
}

export function Footer() {
  const brand = useBusiness();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function onSubmit(event) {
    event.preventDefault();
    const value = email.trim();
    if (!isEmail(value)) {
      setStatus("");
      setError("Enter a valid email address.");
      return;
    }
    const result = saveNewsletter(value);
    setError("");
    setEmail("");
    if (result.delivery === "not_connected") {
      setStatus(
        result.duplicate
          ? "This address is already saved on this device. A mailing service is not connected yet, so it has not been sent."
          : "Saved on this device. A mailing service is not connected yet, so this address has not been sent."
      );
      return;
    }
    setStatus("Thank you. You are on the list.");
  }

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <img className="footer-logo" src="/brand/logo-cream.png" alt="Seido Organics" />
          <p>Organic food for everyday kitchens. The company begins in Punjab.</p>
          <address>{brand.addressLines.join(", ")}</address>
        </div>
        <div>
          <p className="footer-label">VISIT</p>
          <ul>
            {footerVisit.map((item) => (
              <li key={item.to}><Link to={item.to}>{item.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-label">THE PANTRY</p>
          <ul>
            {categories.map((category) => (
              <li key={category.slug}><Link to={`/shop?category=${category.slug}`}>{category.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-label">THE LETTER</p>
          <form className="footer-mail" onSubmit={onSubmit} noValidate>
            <label className="visually-hidden" htmlFor="footer-email">Email</label>
            <input
              id="footer-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={error ? "true" : undefined}
              aria-describedby={error || status ? "footer-email-status" : undefined}
            />
            <button type="submit">Submit</button>
          </form>
          {error ? <p id="footer-email-status" className="footer-note" role="alert">{error}</p> : null}
          {status ? <p id="footer-email-status" className="footer-note" role="status">{status}</p> : null}
          <ul className="footer-contact">
            {brand.phones.map((phone) => (
              <li key={phone.tel}>
                <a href={`tel:${phone.tel}`}>{phone.name} · {phone.display}</a>
              </li>
            ))}
            {brand.emails.map((item) => (
              <li key={item}><a href={`mailto:${item}`}>{item}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap">
        <FooterMark />
      </div>
      <div className="wrap footer-base">
        <ul>
          <li><Link to="/privacy">Privacy Policy</Link></li>
          <li><Link to="/terms">Terms and Conditions</Link></li>
          <li><Link to="/shipping">Shipping and Returns</Link></li>
          <li><Link to="/credits">Image credits</Link></li>
          <li><Link to="/admin/login">Admin Login</Link></li>
        </ul>
        <p className="credit">
          Designed and Maintained by <a href="https://webnxt.co/" target="_blank" rel="noreferrer">WebNxt</a>
        </p>
      </div>
    </footer>
  );
}
