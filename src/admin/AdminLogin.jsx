import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Seo } from "../components/Seo";

export function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function onForgot(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await api("/api/admin/forgot", { method: "POST", body: JSON.stringify({ email }) });
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="plain-page">
      <Seo title="Admin login · Seido Organics" description="Sign in to the Seido Organics desk." />
      <div className="wrap prose">
        <p className="eyebrow">Admin</p>
        <h1>Sign in to the desk.</h1>
        <p>This is for authorised staff only. There is no public registration.</p>
        {forgot ? (
          <form className="stack-form" onSubmit={onForgot}>
            <label>
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
            </label>
            <button className="btn" type="submit" disabled={busy}>Request reset</button>
            <button className="text-button" type="button" onClick={() => setForgot(false)}>Back to sign in</button>
          </form>
        ) : (
          <form className="stack-form" onSubmit={onSubmit}>
            <label>
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
            </label>
            <button className="btn" type="submit" disabled={busy}>Sign in</button>
            <button className="text-button" type="button" onClick={() => setForgot(true)}>Forgot password</button>
          </form>
        )}
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        {notice ? <p className="form-error" role="status">{notice}</p> : null}
        <p><Link className="text-link" to="/">Back to the shop</Link></p>
      </div>
    </section>
  );
}
