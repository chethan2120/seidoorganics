import { useState } from "react";
import { useAccount } from "../context/AccountContext";
import { customerErrors, customerFrom, emptyCustomer } from "../lib/customer";
import { Seo } from "../components/Seo";

const fields = [
  ["name", "Full name", "name"],
  ["email", "Email address", "email"],
  ["phone", "Phone number", "tel"],
  ["address", "Complete address", "street-address"],
  ["city", "City", "address-level2"],
  ["state", "State", "address-level1"],
  ["pin", "PIN code", "postal-code"],
  ["country", "Country", "country-name"],
];

export function Account() {
  const { profile, save } = useAccount();
  const [form, setForm] = useState(() => (profile ? { ...profile } : emptyCustomer));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function onSubmit(event) {
    event.preventDefault();
    const next = customerErrors(form);
    setErrors(next);
    if (Object.keys(next).length) return;
    save(customerFrom(form));
    setStatus("Saved for this visit. A customer account server is not connected, so these details are kept in memory only and are cleared when you close this tab. They are not written to browser storage.");
  }

  return (
    <section className="plain-page">
      <Seo title="Account · Seido Organics" description="Save your Seido Organics delivery details for this visit." />
      <div className="wrap prose">
        <p className="eyebrow">Account</p>
        <h1>{profile ? "Your details." : "Your details for this visit."}</h1>
        <p>
          There is no sign-in yet. You can keep a name, phone and address here so checkout can offer them again in this tab. Nothing on this page creates a password or a permanent account.
        </p>
        <form className="stack-form" onSubmit={onSubmit} noValidate>
          {fields.map(([name, label, auto]) => (
            <label key={name} htmlFor={`account-${name}`}>
              {label}
              <input
                id={`account-${name}`}
                name={name}
                value={form[name]}
                onChange={update}
                autoComplete={auto}
                type={name === "email" ? "email" : "text"}
                inputMode={name === "phone" || name === "pin" ? (name === "pin" ? "numeric" : "tel") : undefined}
                aria-invalid={errors[name] ? "true" : "false"}
              />
              {errors[name] ? <span className="form-error">{errors[name]}</span> : null}
            </label>
          ))}
          {status ? <p className="form-ok" role="status">{status}</p> : null}
          <button className="btn" type="submit">
            Save details
          </button>
        </form>
      </div>
    </section>
  );
}
