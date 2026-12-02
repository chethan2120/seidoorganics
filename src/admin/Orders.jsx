import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";
import { orderLabel } from "./labels";

const statuses = ["", "new", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export function Orders() {
  const [orders, setOrders] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState("");

  function load(next = {}) {
    const params = new URLSearchParams();
    const query = next.q ?? q;
    const state = next.status ?? status;
    const start = next.from ?? from;
    const end = next.to ?? to;
    if (query) params.set("q", query);
    if (state) params.set("status", state);
    if (start) params.set("from", start);
    if (end) params.set("to", end);
    api(`/api/admin/orders?${params.toString()}`)
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <h1>Orders</h1>
      <form
        className="admin-filters"
        onSubmit={(event) => {
          event.preventDefault();
          load();
        }}
      >
        <input placeholder="Order ID or customer" value={q} onChange={(event) => setQ(event.target.value)} />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          {statuses.map((item) => <option key={item || "all"} value={item}>{item ? orderLabel[item] : "All statuses"}</option>)}
        </select>
        <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} aria-label="From date" />
        <input type="date" value={to} onChange={(event) => setTo(event.target.value)} aria-label="To date" />
        <button className="btn" type="submit">Search</button>
      </form>
      {error ? <p className="form-error">{error}</p> : null}
      {!orders ? <p>Loading orders…</p> : orders.length === 0 ? <p>No orders match.</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link></td>
                  <td>{new Date(order.createdAt).toLocaleString("en-IN")}</td>
                  <td>{order.customer.name}<br />{order.customer.phone}</td>
                  <td>{formatINR(order.total)}</td>
                  <td>{order.paymentStatus === "not_connected" ? "Not connected" : order.paymentStatus}</td>
                  <td>{orderLabel[order.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api(`/api/admin/orders/${id}`)
      .then((data) => {
        setOrder(data.order);
        setStatus(data.order.status);
        setNotes(data.order.internalNotes || "");
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function save(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const data = await api(`/api/admin/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, internalNotes: notes }),
      });
      setOrder(data.order);
      setNotice("Order updated.");
    } catch (err) {
      setError(err.message);
    }
  }

  function download() {
    const blob = new Blob([JSON.stringify(order, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${order.publicId}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (error && !order) return <p className="form-error">{error}</p>;
  if (!order) return <p>Loading the order…</p>;
  const person = order.customer;

  return (
    <article className="order-sheet">
      <p className="eyebrow">{order.publicId}</p>
      <h1>{orderLabel[order.status]}</h1>
      <p>{new Date(order.createdAt).toLocaleString("en-IN")}</p>
      <p>Payment: {order.paymentStatus === "not_connected" ? "No payment is connected." : order.paymentStatus}</p>
      <h2>Customer</h2>
      <p>
        {person.name}<br />
        <a href={`tel:+91${person.phone}`}>{person.phone}</a><br />
        <a href={`mailto:${person.email}`}>{person.email}</a><br />
        {person.address}<br />
        {person.city}, {person.state} {person.pin}<br />
        {person.country}
      </p>
      {order.notes ? <p>Customer note: {order.notes}</p> : null}
      <h2>Items</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th></th><th>Product</th><th>Pack</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.image ? <img src={item.image} alt="" /> : "—"}</td>
                <td>{item.name}</td>
                <td>{item.pack}</td>
                <td>{item.qty}</td>
                <td>{formatINR(item.unitPrice)}</td>
                <td>{formatINR(item.unitPrice * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Subtotal {formatINR(order.subtotal)}</p>
      <p>Tax {formatINR(order.tax || 0)}</p>
      <p>Delivery {formatINR(order.deliveryCharge)}</p>
      <p><strong>Total {formatINR(order.total)}</strong></p>
      <form className="stack-form" onSubmit={save}>
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {statuses.filter(Boolean).map((item) => <option key={item} value={item}>{orderLabel[item]}</option>)}
          </select>
        </label>
        <label>
          Internal note
          <textarea rows="3" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <button className="btn" type="submit">Update order</button>
      </form>
      <p className="admin-actions">
        <button className="btn btn-line" type="button" onClick={() => window.print()}>Print</button>
        <button className="btn btn-line" type="button" onClick={download}>Export</button>
      </p>
      {error ? <p className="form-error">{error}</p> : null}
      {notice ? <p className="form-ok">{notice}</p> : null}
      <p className="quiet">Changing the status to Confirmed, Processing, Shipped or Delivered reduces stock once. Cancelling, or moving it back to New, puts that stock back. The names and prices above stay as they were when the order was saved.</p>
    </article>
  );
}
