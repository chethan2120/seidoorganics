import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { Seo } from "../components/Seo";

export function AdminReset() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      await api("/api/admin/reset", { method: "POST", body: JSON.stringify({ token: params.get("token") || "", password }) });
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="plain-page">
      <Seo title="Reset admin password · Seido Organics" description="Set a new password for the Seido Organics desk." />
      <div className="wrap prose">
        <h1>Set a new password.</h1>
        {done ? (
          <p className="form-ok">The password is updated. <Link to="/admin/login">Sign in</Link></p>
        ) : (
          <form className="stack-form" onSubmit={onSubmit}>
            <label>
              New password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" required />
            </label>
            <button className="btn" type="submit">Save password</button>
          </form>
        )}
        {error ? <p className="form-error">{error}</p> : null}
      </div>
    </section>
  );
}
