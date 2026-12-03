import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";
import { enquiryLabel, orderLabel } from "./labels";

function useDesk(from, to) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    api(`/api/admin/dashboard?${params.toString()}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [from, to]);
  return { data, error };
}

function Chart({ rows, field }) {
  const has = rows?.some((row) => row[field] > 0);
  if (!has) return <p>No orders in this range, so this chart stays empty.</p>;
  const max = Math.max(...rows.map((row) => row[field]), 1);
  const width = Math.max(rows.length * 28, 220);
  return (
    <svg className="desk-chart" viewBox={`0 0 ${width} 140`} role="img">
      {rows.map((row, index) => {
        const height = Math.max(2, (row[field] / max) * 100);
        return (
          <g key={`${row.label}-${index}`}>
            <rect x={index * 28 + 6} y={112 - height} width="16" height={height} rx="3" />
            <text x={index * 28 + 14} y="132" textAnchor="middle">{String(row.label).slice(-5)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Range({ from, to, setFrom, setTo }) {
  return (
    <form className="admin-filters" onSubmit={(event) => event.preventDefault()}>
      <label>From<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
      <label>To<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
    </form>
  );
}

export function Analytics() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const { data, error } = useDesk(from, to);
  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <p>Loading analytics…</p>;
  return (
    <div className="desk-page">
      <h1>Analytics</h1>
      <Range from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <p className="quiet">Showing {data.range.from} to {data.range.to}. Cancelled orders are left out of sales.</p>
      {!data.hasOrders ? <p className="desk-empty">No orders have been placed yet.</p> : null}
      <div className="desk-split">
        <section><h2>Daily sales</h2><Chart rows={data.series.daily} field="sales" /></section>
        <section><h2>Daily orders</h2><Chart rows={data.series.daily} field="orders" /></section>
      </div>
      <div className="desk-split">
        <section><h2>Weekly sales</h2><Chart rows={data.series.weekly} field="sales" /></section>
        <section><h2>Monthly sales</h2><Chart rows={data.series.monthly} field="sales" /></section>
      </div>
      <div className="desk-split">
        <section>
          <h2>Most revenue</h2>
          {data.topRevenue.length ? <ul>{data.topRevenue.map((item) => <li key={item.name}>{item.name} · {formatINR(item.revenue)}</li>)}</ul> : <p>No product sales in this range.</p>}
        </section>
        <section>
          <h2>Most often bought</h2>
          {data.topQuantity.length ? <ul>{data.topQuantity.map((item) => <li key={item.name}>{item.name} · {item.qty}</li>)}</ul> : <p>No product sales in this range.</p>}
        </section>
      </div>
    </div>
  );
}

export function Sales() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/admin/orders").then((data) => setOrders(data.orders.filter((order) => order.status !== "cancelled"))).catch((err) => setError(err.message));
  }, []);
  if (error) return <p className="form-error">{error}</p>;
  if (!orders) return <p>Loading sales…</p>;
  const total = orders.reduce((sum, order) => sum + order.total, 0);
  return (
    <div className="desk-page">
      <h1>Sales</h1>
      <p>{orders.length === 0 ? "No completed or open sales yet. Cancelled orders are excluded." : `${orders.length} orders · ${formatINR(total)}`}</p>
      <OrderTable orders={orders} />
      <Link to="/admin/orders">Open the order desk</Link>
    </div>
  );
}

function OrderTable({ orders }) {
  if (!orders.length) return null;
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link></td>
              <td>{order.customer.name}</td>
              <td>{formatINR(order.total)}</td>
              <td>{order.paymentStatus}</td>
              <td>{orderLabel[order.status] || order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function useOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/admin/orders").then((data) => setOrders(data.orders)).catch((err) => setError(err.message));
  }, []);
  return { orders, error };
}

export function Payments() {
  const { orders, error } = useOrders();
  if (error) return <p className="form-error">{error}</p>;
  if (!orders) return <p>Loading payments…</p>;
  const paid = orders.filter((order) => order.paymentStatus === "paid");
  const pending = orders.filter((order) => order.paymentStatus !== "paid" && order.paymentStatus !== "refunded" && order.status !== "cancelled");
  return (
    <div className="desk-page">
      <h1>Payment</h1>
      <p>The shop does not charge a card yet. Orders are stored with the payment state recorded at checkout.</p>
      <h2>Paid</h2>
      {paid.length ? <OrderTable orders={paid} /> : <p>No paid orders are recorded.</p>}
      <h2>Pending</h2>
      {pending.length ? <OrderTable orders={pending} /> : <p>No pending payments.</p>}
      <Link to="/admin/orders">Open the order desk</Link>
    </div>
  );
}

export function Refunds() {
  const { orders, error } = useOrders();
  if (error) return <p className="form-error">{error}</p>;
  if (!orders) return <p>Loading refunds…</p>;
  const refunds = orders.filter((order) => order.paymentStatus === "refunded");
  return (
    <div className="desk-page">
      <h1>Refund</h1>
      {refunds.length ? <OrderTable orders={refunds} /> : <p>No refunds are recorded. Payment is not connected, so this desk has not refunded an order.</p>}
      <Link to="/admin/orders">Open the order desk</Link>
    </div>
  );
}

export function Invoices() {
  const { orders, error } = useOrders();
  if (error) return <p className="form-error">{error}</p>;
  if (!orders) return <p>Loading invoices…</p>;
  return (
    <div className="desk-page">
      <h1>Invoice</h1>
      {orders.length === 0 ? <p>No invoices yet. An order record is the invoice.</p> : <OrderTable orders={orders} />}
      <Link to="/admin/orders">Open the order desk</Link>
    </div>
  );
}

export function Returns() {
  return (
    <div className="desk-page">
      <h1>Return</h1>
      <p>No returns are recorded. This desk does not have a separate returns ledger yet.</p>
      <Link to="/admin/orders">Open the order desk</Link>
    </div>
  );
}

export function Notifications() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/admin/enquiries").then((data) => setRows(data.enquiries || data)).catch((err) => setError(err.message));
  }, []);
  if (error) return <p className="form-error">{error}</p>;
  if (!rows) return <p>Loading notifications…</p>;
  const list = Array.isArray(rows) ? rows : [];
  return (
    <div className="desk-page">
      <h1>Notification</h1>
      {list.length === 0 ? <p>No enquiries yet.</p> : (
        <ul className="desk-notes">
          {list.map((item) => (
            <li key={item.id}>
              <Link to={item.kind === "bulk" ? "/admin/bulk" : "/admin/enquiries"}>{item.name}</Link>
              <span>{item.kind === "bulk" ? "Bulk order" : "Contact"} · {enquiryLabel[item.status] || item.status}</span>
              <small>{new Date(item.created_at).toLocaleString("en-IN")}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
