import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { enquiryLabel } from "./labels";

export function Enquiries({ kind }) {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const title = kind === "bulk" ? "Bulk enquiries" : "Customer enquiries";

  function load(next = {}) {
    const params = new URLSearchParams({ kind });
    const query = next.q ?? q;
    const state = next.status ?? status;
    if (query) params.set("q", query);
    if (state) params.set("status", state);
    api(`/api/admin/enquiries?${params.toString()}`)
      .then((data) => setRows(data.enquiries))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    setQ("");
    setStatus("");
    load({ q: "", status: "" });
  }, [kind]);

  async function save(item, patch) {
    setError("");
    try {
      await api(`/api/admin/enquiries/${item.id}`, { method: "PATCH", body: JSON.stringify(patch) });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>{title}</h1>
      <form className="admin-filters" onSubmit={(event) => { event.preventDefault(); load(); }}>
        <input placeholder="Name, email or phone" value={q} onChange={(event) => setQ(event.target.value)} />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="progress">In progress</option>
          <option value="contacted">Contacted</option>
          <option value="completed">Completed</option>
          <option value="resolved">Resolved</option>
        </select>
        <button className="btn" type="submit">Search</button>
      </form>
      {error ? <p className="form-error">{error}</p> : null}
      {!rows ? <p>Loading enquiries…</p> : rows.length === 0 ? <p>No enquiries match.</p> : (
        <div className="admin-list">
          {rows.map((item) => (
            <article key={item.id}>
              <p className="eyebrow">{kind === "bulk" ? "Bulk order enquiry" : item.subject || "Contact"} · {enquiryLabel[item.status]}</p>
              <h2>{item.name}</h2>
              <p>{new Date(item.created_at).toLocaleString("en-IN")}</p>
              <p>
                <a href={`mailto:${item.email}`}>{item.email}</a>
                {item.phone ? <> · <a href={`tel:+91${item.phone}`}>{item.phone}</a></> : null}
              </p>
              <p>{item.message}</p>
              <label>
                Internal note
                <textarea
                  rows="2"
                  defaultValue={item.internal_notes || ""}
                  onBlur={(event) => {
                    if (event.target.value !== (item.internal_notes || "")) save(item, { internalNotes: event.target.value });
                  }}
                />
              </label>
              <label>
                Status
                <select value={item.status} onChange={(event) => save(item, { status: event.target.value })}>
                  <option value="new">New</option>
                  <option value="progress">In progress</option>
                  <option value="contacted">Contacted</option>
                  <option value="completed">Completed</option>
                  <option value="resolved">Resolved</option>
                </select>
              </label>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
