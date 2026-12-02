import { useState } from "react";
import { useBusiness } from "../context/SettingsContext";
import { api } from "../lib/api";
import { isEmail } from "../lib/integrations";
import { Mast } from "../components/Mast";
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
      <Mast
        tone="mast-contact"
        eyebrow="Contact"
        title="Write, or call."
        lede="The people and the address. The form saves your message for the desk. It does not send email by itself."
        image="/images/honeycomb-drip.jpg"
        alt="Honey dripping across a wooden dipper"
        logo
      />
      <section className="contact-page">
        <div className="wrap">
          <div className="contact-frame">
          <aside className="contact-aside">
            <img src="/images/bread-flour.jpg" alt="Loaves of bread and wheat ears on a floured wooden table" />
            <ul className="contact-list large">
              {business.phones.map((phone) => (
                <li key={phone.tel}>
                  <span>{phone.name}</span>
                  <a href={`tel:${phone.tel}`}>{phone.display}</a>
                </li>
              ))}
              {business.emails.map((email) => (
                <li key={email}>
                  <span>Email</span>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              ))}
              <li>
                <span>Address</span>
                <address>
                  {business.addressLines.map((line) => (
                    <span key={line}>
                      {line}
                      <br />
                    </span>
                  ))}
                </address>
                <a className="text-link" href={maps}>Open in maps</a>
              </li>
            </ul>
          </aside>
          <form className="stack-form contact-form" onSubmit={onSubmit} noValidate>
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
              Send message
            </button>
            {status ? <p className={failed ? "form-error" : "form-ok"} role="status">{status}</p> : null}
          </form>
          </div>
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
