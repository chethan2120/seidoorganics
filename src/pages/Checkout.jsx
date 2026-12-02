import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SAMPLE_NOTICE } from "../data/site";
import { useAccount } from "../context/AccountContext";
import { useCart } from "../context/CartContext";
import { useBusiness } from "../context/SettingsContext";
import { api } from "../lib/api";
import { customerErrors, customerFrom, emptyCustomer } from "../lib/customer";
import { formatINR } from "../lib/money";
import { buildOrderMessage } from "../lib/whatsappOrder";
import { chargeBreakdown } from "../lib/totals";
import { Seo } from "../components/Seo";
import { WhatsAppSend } from "../components/WhatsAppSend";

export function Checkout() {
  const { items, subtotal } = useCart();
  const business = useBusiness();
  const charges = chargeBreakdown(subtotal, business);
  const { profile, save } = useAccount();
  const [mode, setMode] = useState(profile ? "saved" : "other");
  const [saveDefault, setSaveDefault] = useState(false);
  const [form, setForm] = useState(() => (profile ? { ...emptyCustomer, ...profile, notes: "" } : { ...emptyCustomer, notes: "" }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = useRef("");

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function choose(next) {
    setMode(next);
    setMessage("");
    setErrors({});
    if (next === "saved" && profile) {
      setForm((current) => ({ ...emptyCustomer, ...profile, notes: current.notes }));
      setSaveDefault(false);
      return;
    }
    setForm((current) => ({ ...emptyCustomer, notes: current.notes }));
    setSaveDefault(false);
  }

  async function onSubmit(event) {
    event.preventDefault();
    const next = customerErrors(form);
    setErrors(next);
    setSaveError("");
    if (Object.keys(next).length || items.length === 0) {
      const first = Object.keys(next)[0];
      if (first) document.getElementById(`co-${first}`)?.focus();
      return;
    }
    const person = customerFrom(form);
    if (saveDefault) save(person);
    const lines = items.map((item) => ({
      name: item.product.name,
      pack: item.product.samplePack,
      qty: item.qty,
      price: item.product.samplePrice,
    }));
    if (!key.current) key.current = crypto.randomUUID();
    setBusy(true);
    try {
      const result = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: person,
          notes: form.notes,
          items: items.map((item) => ({ slug: item.product.slug, qty: item.qty })),
          idempotencyKey: key.current,
        }),
      });
      setOrderId(result.order.publicId);
      setMessage(
        buildOrderMessage({
          customer: person,
          notes: form.notes,
          items: lines,
          deliveryCharge: result.order.deliveryCharge,
          tax: result.order.tax,
          reference: result.order.publicId,
        })
      );
    } catch (err) {
      setMessage("");
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Seo title="Checkout · Seido Organics" description="Prepare a Seido Organics order request. Payment is not connected, and WhatsApp does not confirm the order." />
      <section className="plain-page">
        <div className="wrap">
          <p className="eyebrow">Checkout</p>
          <h1>Delivery details.</h1>
          {items.length === 0 ? (
            <div className="empty">
              <p>There is nothing to check out.</p>
              <Link className="btn" to="/shop">
                Explore our foods
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <form className="stack-form" onSubmit={onSubmit} noValidate>
                {profile ? (
                  <fieldset className="address-choice">
                    <legend>Delivery address</legend>
                    <label className="check">
                      <input type="radio" name="address-mode" checked={mode === "saved"} onChange={() => choose("saved")} />
                      Use the address saved on this visit
                    </label>
                    <label className="check">
                      <input type="radio" name="address-mode" checked={mode === "other"} onChange={() => choose("other")} />
                      Use a different address
                    </label>
                  </fieldset>
                ) : (
                  <p>No address is saved yet. Enter one below, or save it first from the account page.</p>
                )}
                {mode === "saved" && profile ? (
                  <address className="saved-address">
                    {profile.name}
                    <br />
                    {profile.address}
                    <br />
                    {profile.city}, {profile.state} {profile.pin}
                    <br />
                    {profile.country}
                    <br />
                    {profile.phone}
                  </address>
                ) : null}
                <Field id="co-name" label="Full name" name="name" value={form.name} error={errors.name} onChange={update} autoComplete="name" readOnly={mode === "saved"} />
                <Field id="co-phone" label="Phone number" name="phone" value={form.phone} error={errors.phone} onChange={update} autoComplete="tel" inputMode="tel" readOnly={mode === "saved"} />
                <Field id="co-email" label="Email address" name="email" type="email" value={form.email} error={errors.email} onChange={update} autoComplete="email" readOnly={mode === "saved"} />
                <Field id="co-address" label="Complete address" name="address" value={form.address} error={errors.address} onChange={update} autoComplete="street-address" readOnly={mode === "saved"} />
                <Field id="co-city" label="City" name="city" value={form.city} error={errors.city} onChange={update} autoComplete="address-level2" readOnly={mode === "saved"} />
                <Field id="co-state" label="State" name="state" value={form.state} error={errors.state} onChange={update} autoComplete="address-level1" readOnly={mode === "saved"} />
                <Field id="co-pin" label="PIN code" name="pin" value={form.pin} error={errors.pin} onChange={update} inputMode="numeric" autoComplete="postal-code" readOnly={mode === "saved"} />
                <Field id="co-country" label="Country" name="country" value={form.country} error={errors.country} onChange={update} autoComplete="country-name" readOnly={mode === "saved"} />
                {mode === "other" ? (
                  <label className="check">
                    <input type="checkbox" checked={saveDefault} onChange={(event) => setSaveDefault(event.target.checked)} />
                    Save this as my default address for this visit
                  </label>
                ) : null}
                <label>
                  Additional instructions, if any
                  <textarea name="notes" rows="3" value={form.notes} onChange={update} />
                </label>
                <div className="pay-note">
                  <h2>Quantity and payment</h2>
                  <p>
                    The basket uses the listed sample packs. Change how many packs you want from the cart. A custom weight is not priced, so it belongs on the{" "}
                    <Link to="/bulk">bulk order</Link> enquiry instead.
                  </p>
                  <p>
                    No payment gateway is connected. Nothing is charged here. Tax is {formatINR(charges.tax)}
                    {charges.taxPercent ? ` (${charges.taxPercent}%)` : ""}. Delivery is {formatINR(charges.delivery)}.
                  </p>
                </div>
                <button className="btn" type="submit" disabled={busy || Boolean(orderId)}>
                  {orderId ? "Order request saved" : "Save order request"}
                </button>
                {saveError ? <p className="form-error" role="alert">{saveError}</p> : null}
                {orderId ? (
                  <p className="form-ok" role="status">
                    Saved as {orderId}. Status: New, awaiting confirmation. Opening WhatsApp does not confirm it, and nothing has been charged.
                  </p>
                ) : null}
                {message ? <WhatsAppSend message={message} number={business.orderWhatsapp} /> : null}
                <p className="quiet">The cart stays as it is. Opening WhatsApp does not confirm the order. You have to send the message.</p>
              </form>
              <aside className="summary">
                <h2>Basket</h2>
                <ul className="summary-lines">
                  {items.map((item) => (
                    <li key={item.id}>
                      <span>
                        {item.product.name} × {item.qty}
                        <em>{item.product.samplePack}</em>
                      </span>
                      <span>{formatINR(item.product.samplePrice * item.qty)}</span>
                    </li>
                  ))}
                </ul>
                <p>Subtotal {formatINR(subtotal)}</p>
                <p>Tax{charges.taxPercent ? ` (${charges.taxPercent}%)` : ""} {formatINR(charges.tax)}</p>
                <p>Delivery {formatINR(charges.delivery)}</p>
                <p className="summary-figure">{formatINR(charges.total)}</p>
                <p className="sample-banner">{SAMPLE_NOTICE}</p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function Field({ id, label, name, error, ...props }) {
  return (
    <label htmlFor={id}>
      {label}
      <input id={id} name={name} aria-invalid={error ? "true" : "false"} {...props} />
      {error ? <span className="form-error">{error}</span> : null}
    </label>
  );
}
