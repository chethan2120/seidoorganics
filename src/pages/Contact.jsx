import { useState } from "react";
import { useBusiness } from "../context/SettingsContext";
import { api } from "../lib/api";
import { isEmail } from "../lib/integrations";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";

const empty = { name: "", phone: "", email: "", subject: "General", message: "" };

export function Contact() {
  const business = useBusiness();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Enter your name.";
    const phone = form.phone.replace(/\s/g, "");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) next.phone = "Enter a 10-digit mobile number.";
    if (!isEmail(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.message.trim().length < 10) next.message = "Write a message of at least a sentence.";
    return next;
  }

  async function onSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setStatus("");
    setFailed(false);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await api("/api/enquiries", { method: "POST", body: JSON.stringify({ ...form, kind: "contact" }) });
      setStatus("Your message is saved for the desk. A mail server is not connected, so this form does not send an email by itself. You can still write to the addresses below.");
      setForm(empty);
    } catch (err) {
      setFailed(true);
      setStatus(err.message || "The message was not saved.");
    } finally {
      setBusy(false);
    }
  }

  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.mapsQuery)}`;

  return (
    <>
      <Seo title="Contact · Seido Organics" description="Call, email or write to Seido Organics in Village Mehma, Ferozepur, Punjab." />
      <header className="photo-banner contact-photo">
        <img src="/images/look/contact-banner.jpg" alt="A leafy plant on the left and two hands holding wheat grains on the right" />
        <div className="photo-banner-copy">
          <p className="eyebrow on-dark hero-rise">Contact</p>
          <h1 className="hero-rise delay-1">Get in touch.</h1>
          <p className="hero-rise delay-2">We’d love to hear from you.</p>
          <a className="btn hero-rise delay-3" href="#write">Contact us</a>
        </div>
      </header>

      <section className="contact-page" id="write">
        <div className="wrap contact-desk">
          <Reveal as="aside" className="desk-card">
            <p className="eyebrow">Our contact details</p>
            <h2>How to reach Seido.</h2>
            <ul className="contact-list large">
              {business.phones.map((phone) => (
                <li key={phone.tel}>
                  <a className="contact-chip" href={`tel:${phone.tel}`}>
                    <span>{phone.name}</span>
                    <strong>{phone.display}</strong>
                  </a>
                </li>
              ))}
              {business.emails.map((email) => (
                <li key={email}>
                  <a className="contact-chip" href={`mailto:${email}`}>
                    <span>Email</span>
                    <strong>{email}</strong>
                  </a>
                </li>
              ))}
              <li>
                <a className="contact-chip" href={maps} target="_blank" rel="noreferrer">
                  <span>Address</span>
                  <strong>
                    {business.addressLines.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </strong>
                </a>
              </li>
            </ul>
          </Reveal>
          <form className="stack-form contact-form desk-card" onSubmit={onSubmit} noValidate>
            <h2>Leave a note.</h2>
            <Field label="Name" name="name" value={form.name} error={errors.name} onChange={update} autoComplete="name" />
            <Field label="Mobile" name="phone" value={form.phone} error={errors.phone} onChange={update} autoComplete="tel" inputMode="tel" />
            <Field label="Email" name="email" type="email" value={form.email} error={errors.email} onChange={update} autoComplete="email" />
            <label>
              Subject
              <select name="subject" value={form.subject} onChange={update}>
                <option>General</option>
                <option>Product</option>
                <option>Order</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              Message
              <textarea name="message" rows="5" value={form.message} onChange={update} aria-invalid={errors.message ? "true" : "false"} />
              {errors.message ? <span className="form-error">{errors.message}</span> : null}
            </label>
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Sending" : "Send message"}
            </button>
            {status ? <p className={failed ? "form-error" : "form-ok"} role="status">{status}</p> : null}
          </form>
          <div className="desk-card desk-map">
            <iframe
              title="Seido Organics on the map, Village Mehma, Ferozepur"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(business.mapsQuery)}&z=14&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a href={maps} target="_blank" rel="noreferrer">Open in maps</a>
          </div>
        </div>
      </section>

      <section className="contact-people" aria-labelledby="people-title">
        <div className="wrap">
          <p className="eyebrow">Speak with us</p>
          <h2 id="people-title">The people on the phone.</h2>
          <p className="quiet">Two numbers, two inboxes, and the address in Village Mehma.</p>
          <div className="people-grid">
            {business.phones.map((phone) => (
              <a className="person-card" key={phone.tel} href={`tel:${phone.tel}`}>
                <span>Telephone</span>
                <strong>{phone.name}</strong>
                <em>{phone.display}</em>
              </a>
            ))}
          </div>
          <ul className="people-mail">
            {business.emails.map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="close-band" aria-labelledby="contact-close">
        <img src="/images/turmeric-root.jpg" alt="Fresh turmeric roots beside a wooden board" />
        <div className="close-copy">
          <p className="eyebrow on-dark">Seido Organics</p>
          <h2 id="contact-close">The desk is in Ferozepur.</h2>
          <a className="btn btn-cream" href="#write">Write to the desk</a>
        </div>
      </section>
    </>
  );
}

function Field({ label, name, error, ...props }) {
  return (
    <label>
      {label}
      <input name={name} aria-invalid={error ? "true" : "false"} {...props} />
      {error ? <span className="form-error">{error}</span> : null}
    </label>
  );
}
