import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCatalogue } from "../context/CatalogueContext";
import { useBusiness } from "../context/SettingsContext";
import { api } from "../lib/api";
import { customerErrors, customerFrom, emptyCustomer } from "../lib/customer";
import { buildOrderMessage } from "../lib/whatsappOrder";
import { Seo } from "../components/Seo";
import { WhatsAppSend } from "../components/WhatsAppSend";

const units = ["kg", "g", "pack", "piece"];

export function BulkOrder() {
  const { products, ready, error: catalogueError } = useCatalogue();
  const business = useBusiness();
  const [params] = useSearchParams();
  const initial = products.some((item) => item.slug === params.get("product")) ? params.get("product") : products[0]?.slug || "";
  const [productSlug, setProductSlug] = useState(initial);
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("kg");
  const [customer, setCustomer] = useState(emptyCustomer);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const product = products.find((item) => item.slug === productSlug) || products[0] || null;

  useEffect(() => {
    if (!productSlug && products[0]) setProductSlug(products[0].slug);
  }, [productSlug, products]);

  const preview = useMemo(() => {
    if (!message) return "";
    return message;
  }, [message]);

  function update(event) {
    setCustomer((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const next = customerErrors(customer);
    const amount = Number(quantity);
    if (!quantity.trim() || !Number.isFinite(amount) || amount <= 0) next.quantity = "Enter the quantity you need.";
    setErrors(next);
    setSaveError("");
    if (Object.keys(next).length || !product) return;
    const person = customerFrom(customer);
    const note = notes.trim() || "Bulk order enquiry. Please quote a price for this quantity.";
    try {
      await api("/api/enquiries", {
        method: "POST",
        body: JSON.stringify({
          kind: "bulk",
          ...person,
          subject: "Bulk order",
          message: `${product.name}: ${amount} ${unit}. Listed pack is ${product.samplePack}. ${note}`,
        }),
      });
      setSaved(true);
      setMessage(
        buildOrderMessage({
          customer: person,
          quote: true,
          items: [
            {
              name: product.name,
              pack: `${amount} ${unit} (sample pack listed on the shop is ${product.samplePack}; this quantity is not priced here)`,
              qty: 1,
              price: 0,
            },
          ],
          notes: note,
        })
      );
    } catch (err) {
      setSaved(false);
      setMessage("");
      setSaveError(err.message);
    }
  }

  return (
    <section className="plain-page">
      <Seo title="Bulk order · Seido Organics" description="Send a bulk-order enquiry for a Seido Organics product. This does not confirm an order." />
      <div className="wrap prose">
        <p className="eyebrow">Bulk order</p>
        <h1>Ask for a larger quantity.</h1>
        <p>
          This is an enquiry, not the wishlist and not a priced checkout. Custom amounts are not priced on the shop, so the message asks Seido Organics to quote them. Sending it does not confirm an order.
        </p>
        {!ready ? <p>Loading the pantry…</p> : null}
        {catalogueError ? <p className="form-error">{catalogueError}</p> : null}
        {ready && product ? <form className="stack-form" onSubmit={onSubmit} noValidate>
          <label>
            Product
            <select value={product.slug} onChange={(event) => setProductSlug(event.target.value)}>
              {products.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <div className="split-fields">
            <label>
              Quantity
              <input value={quantity} onChange={(event) => setQuantity(event.target.value)} inputMode="decimal" />
              {errors.quantity ? <span className="form-error">{errors.quantity}</span> : null}
            </label>
            <label>
              Unit
              <select value={unit} onChange={(event) => setUnit(event.target.value)}>
                {units.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Field label="Full name" name="name" value={customer.name} error={errors.name} onChange={update} autoComplete="name" />
          <Field label="Phone" name="phone" value={customer.phone} error={errors.phone} onChange={update} autoComplete="tel" inputMode="tel" />
          <Field label="Email" name="email" type="email" value={customer.email} error={errors.email} onChange={update} autoComplete="email" />
          <Field label="Address" name="address" value={customer.address} error={errors.address} onChange={update} autoComplete="street-address" />
          <Field label="City" name="city" value={customer.city} error={errors.city} onChange={update} autoComplete="address-level2" />
          <Field label="State" name="state" value={customer.state} error={errors.state} onChange={update} autoComplete="address-level1" />
          <Field label="PIN code" name="pin" value={customer.pin} error={errors.pin} onChange={update} inputMode="numeric" autoComplete="postal-code" />
          <Field label="Country" name="country" value={customer.country} error={errors.country} onChange={update} autoComplete="country-name" />
          <label>
            Additional requirements
            <textarea rows="4" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <button className="btn" type="submit" disabled={saved}>
            {saved ? "Enquiry saved" : "Save bulk enquiry"}
          </button>
        </form> : null}
        {ready && !product && !catalogueError ? <p>No products are listed yet.</p> : null}
        {saveError ? <p className="form-error">{saveError}</p> : null}
        {saved ? <p className="form-ok">Saved as a bulk enquiry. Opening WhatsApp does not confirm an order.</p> : null}
        {preview ? <WhatsAppSend message={preview} number={business.orderWhatsapp} label="Open WhatsApp with this enquiry" /> : null}
        {product ? (
          <p>
            <Link className="text-link" to={`/product/${product.slug}`}>
              Back to {product.name}
            </Link>
          </p>
        ) : null}
      </div>
    </section>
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
