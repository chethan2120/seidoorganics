import { useEffect, useState } from "react";
import { api } from "../lib/api";

const empty = {
  contactEmail: "",
  contactEmail2: "",
  phoneName: "",
  phone: "",
  phoneName2: "",
  phone2: "",
  whatsappName: "",
  whatsapp: "",
  orderWhatsapp: "",
  address: "",
  deliveryCharge: "0",
  taxPercent: "0",
  lowStockThreshold: "5",
};

export function Settings() {
  const [form, setForm] = useState(empty);
  const [password, setPassword] = useState({ current: "", next: "" });
  const [smtp, setSmtp] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api("/api/admin/settings")
      .then((data) => {
        setSmtp(data.smtp);
        setForm({
          ...empty,
          ...data.settings,
          deliveryCharge: String(data.settings.deliveryCharge),
          taxPercent: String(data.settings.taxPercent ?? 0),
          lowStockThreshold: String(data.settings.lowStockThreshold),
        });
      })
      .catch((err) => setError(err.message));
  }, []);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(form) });
      setNotice("Settings saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await api("/api/admin/password", {
        method: "POST",
        body: JSON.stringify({ current: password.current, password: password.next }),
      });
      setPassword({ current: "", next: "" });
      setNotice("Password changed.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Settings</h1>
      <form className="stack-form admin-form" onSubmit={save}>
        <label>Contact email<input name="contactEmail" value={form.contactEmail} onChange={update} /></label>
        <label>Second email<input name="contactEmail2" value={form.contactEmail2} onChange={update} /></label>
        <label>First contact name<input name="phoneName" value={form.phoneName} onChange={update} /></label>
        <label>First phone<input name="phone" value={form.phone} onChange={update} /></label>
        <label>Second contact name<input name="phoneName2" value={form.phoneName2} onChange={update} /></label>
        <label>Second phone<input name="phone2" value={form.phone2} onChange={update} /></label>
        <label>WhatsApp enquiry name<input name="whatsappName" value={form.whatsappName} onChange={update} /></label>
        <label>WhatsApp enquiry number<input name="whatsapp" value={form.whatsapp} onChange={update} /></label>
        <label>WhatsApp order number<input name="orderWhatsapp" value={form.orderWhatsapp} onChange={update} /></label>
        <p className="quiet">Leave the order number empty until the business confirms which line should receive orders. The enquiry button will not be copied into it.</p>
        <label>Address<textarea name="address" rows="3" value={form.address} onChange={update} /></label>
        <label>Delivery charge in rupees<input name="deliveryCharge" inputMode="decimal" value={form.deliveryCharge} onChange={update} /></label>
        <label>Tax percent<input name="taxPercent" inputMode="decimal" value={form.taxPercent} onChange={update} /></label>
        <p className="quiet">Tax is a percent of the basket subtotal. Delivery is a flat rupee amount. Both appear in the cart, and 0 leaves that line at zero. Payment stays unconnected.</p>
        <label>Low-stock threshold<input name="lowStockThreshold" inputMode="numeric" value={form.lowStockThreshold} onChange={update} /></label>
        <button className="btn" type="submit">Save settings</button>
      </form>
      <h2>Password</h2>
      <form className="stack-form admin-form" onSubmit={changePassword}>
        <label>Current password<input type="password" value={password.current} onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))} /></label>
        <label>New password<input type="password" value={password.next} onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))} /></label>
        <button className="btn" type="submit">Change password</button>
      </form>
      <p className="quiet">
        {smtp
          ? "SMTP host is set, but this server still does not send mail. Use this form, or npm run admin:password, to change the password."
          : "Password reset email is not available because SMTP is not configured. Change the password here, or set ADMIN_PASSWORD and run npm run admin:password."}
      </p>
      {error ? <p className="form-error">{error}</p> : null}
      {notice ? <p className="form-ok">{notice}</p> : null}
    </>
  );
}
