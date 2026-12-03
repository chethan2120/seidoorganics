import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";
import { enquiryLabel, orderLabel } from "./labels";

const categoryName = {
  wheat: "Wheat Flour & Atta",
  rice: "Rice & Grains",
  spices: "Spices & Masalas",
  honey: "Honey & Natural Sweeteners",
  "dry-fruits": "Dry Fruits & Nuts",
  essentials: "More Organic Essentials",
};

function money(value) {
  return formatINR(value || 0);
}

function Change({ value }) {
  if (value === null || value === undefined) return null;
  return <em>{value > 0 ? `+${value}%` : `${value}%`} vs the previous period</em>;
}

function Chart({ rows, field, empty }) {
  const has = rows?.some((row) => row[field] > 0);
  if (!has) return <p className="quiet">{empty}</p>;
  const max = Math.max(...rows.map((row) => row[field]), 1);
  const width = Math.max(rows.length * 28, 220);
  return (
    <svg className="desk-chart" viewBox={`0 0 ${width} 140`} role="img">
      {rows.map((row, index) => {
        const height = Math.max(2, (row[field] / max) * 100);
        return (
          <g key={row.label}>
            <rect x={index * 28 + 6} y={112 - height} width="16" height={height} rx="3" />
            <text x={index * 28 + 14} y="132" textAnchor="middle">{String(row.label).slice(-5)}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/admin/dashboard").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <p>Loading the desk…</p>;

  const cards = [
    ["Today's sales", money(data.sales?.today), data.sales?.todayChange],
    ["This month's sales", money(data.sales?.month), data.sales?.monthChange],
    ["Total orders", data.orders, null],
    ["Pending orders", data.pendingOrders, null],
    ["Total products", data.products, null],
    ["Low stock products", data.lowStock, null],
  ];

  return (
    <div className="desk-page">
      <h1>Overview</h1>
      <div className="desk-kpis">
        {cards.map(([label, value, change]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <Change value={change} />
          </article>
        ))}
      </div>
      {!data.hasOrders ? <p className="desk-empty">No orders have been placed yet, so sales charts and rankings stay empty.</p> : null}
      <div className="desk-split">
        <section>
          <h2>Daily sales</h2>
          <Chart rows={data.series?.daily} field="sales" empty="No sales in this range." />
          <Link to="/admin/analytics">Open analytics</Link>
        </section>
        <section>
          <h2>Daily orders</h2>
          <Chart rows={data.series?.daily} field="orders" empty="No orders in this range." />
          <Link to="/admin/sales">Open sales</Link>
        </section>
      </div>
      <div className="desk-split">
        <section>
          <h2>Low stock</h2>
          {data.lowStockItems?.length ? (
            <ul>{data.lowStockItems.map((item) => <li key={item.id}><Link to={`/admin/products/${item.id}`}>{item.name}</Link> · {item.stock} left</li>)}</ul>
          ) : <p>No products are on the low-stock line.</p>}
        </section>
        <section>
          <h2>Out of stock</h2>
          {data.outOfStockItems?.length ? (
            <ul>{data.outOfStockItems.map((item) => <li key={item.id}><Link to={`/admin/products/${item.id}`}>{item.name}</Link></li>)}</ul>
          ) : <p>No active products are out of stock.</p>}
        </section>
      </div>
      <section>
        <h2>Recent orders</h2>
        {data.recentOrders.length === 0 ? <p>No orders yet.</p> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link></td>
                    <td>{order.customer.name}</td>
                    <td>{money(order.total)}</td>
                    <td>{orderLabel[order.status] || order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link to="/admin/orders">All orders</Link>
      </section>
      <div className="desk-split">
        <section>
          <h2>Recent payments</h2>
          {data.payments?.recent?.length ? (
            <ul>{data.payments.recent.map((order) => <li key={order.id}><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link> · {money(order.total)}</li>)}</ul>
          ) : <p>No paid orders are recorded. Payment is not connected on the shop.</p>}
          <Link to="/admin/payments">Payments</Link>
        </section>
        <section>
          <h2>Pending payments</h2>
          {data.payments?.pending?.length ? (
            <ul>{data.payments.pending.map((order) => <li key={order.id}><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link> · {order.paymentStatus}</li>)}</ul>
          ) : <p>No pending payments.</p>}
        </section>
      </div>
      <div className="desk-split">
        <section>
          <h2>Recent refunds</h2>
          {data.refunds?.length ? (
            <ul>{data.refunds.map((order) => <li key={order.id}><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link></li>)}</ul>
          ) : <p>No refunds are recorded.</p>}
          <Link to="/admin/refunds">Refunds</Link>
        </section>
        <section>
          <h2>Recent returns</h2>
          <p>No returns are recorded.</p>
          <Link to="/admin/returns">Returns</Link>
        </section>
      </div>
      <section>
        <h2>Categories by revenue</h2>
        {data.categories?.length ? (
          <ul>{data.categories.map((item) => <li key={item.category}>{categoryName[item.category] || item.category} · {money(item.revenue)} · {item.qty} sold</li>)}</ul>
        ) : <p>No category sales yet.</p>}
      </section>
      <section>
        <h2>Recent enquiries</h2>
        {data.recentEnquiries.length === 0 ? <p>No enquiries yet.</p> : (
          <ul>
            {data.recentEnquiries.map((item) => (
              <li key={item.id}><Link to="/admin/notifications">{item.name}</Link> · {enquiryLabel[item.status] || item.status}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
