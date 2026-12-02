import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { footerVisit } from "../data/site";
import { useBusiness } from "../context/SettingsContext";
import { isEmail, saveNewsletter } from "../lib/integrations";
import HalftoneWordmarkFooter from "./ui/halftone-wordmark-footer";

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

  const columns = [
    { title: "Visit", links: footerVisit.map((item) => ({ label: item.label, href: item.to })) },
    { title: "The pantry", links: categories.map((category) => ({ label: category.name, href: `/shop/${category.slug}` })) },
    {
      title: "Contact",
      links: [
        ...brand.phones.map((phone) => ({ label: `${phone.name} · ${phone.display}`, href: `tel:${phone.tel}` })),
        ...brand.emails.map((item) => ({ label: item, href: `mailto:${item}` })),
        { label: "Open in maps", href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand.mapsQuery)}` },
      ],
    },
  ];

  return (
    <HalftoneWordmarkFooter
      wordmark="seido"
      label="Seido Organics"
      meta={brand.addressLines.join(", ")}
      columns={columns}
      footnote={
        <>
          <ul className="hwf-links">
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms and Conditions</Link></li>
            <li><Link to="/shipping">Shipping and Returns</Link></li>
            <li><Link to="/credits">Image credits</Link></li>
            <li><Link to="/admin/login">Admin Login</Link></li>
          </ul>
          <p className="credit">
            Designed and Maintained by <a href="https://webnxt.co/" target="_blank" rel="noreferrer">WebNxt</a>
          </p>
        </>
      }
    >
      <p>Organic food for everyday kitchens. The company begins in Punjab, with a stated wish to reach further than India.</p>
      <form className="hwf-mail" onSubmit={onSubmit} noValidate>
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
      {error ? <p id="footer-email-status" className="hwf-feedback" role="alert">{error}</p> : null}
      {status ? <p id="footer-email-status" className="hwf-feedback" role="status">{status}</p> : null}
    </HalftoneWordmarkFooter>
  );
}
