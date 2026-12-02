import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";
import { enquiryLabel, orderLabel } from "./labels";

export function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/admin/dashboard").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <p>Loading the desk…</p>;

  const stats = [
    ["Products", data.products],
    ["Active", data.activeProducts],
    ["Out of stock", data.outOfStock],
    ["Low stock", data.lowStock],
    ["Orders", data.orders],
    ["Pending", data.pendingOrders],
    ["Processing", data.processingOrders],
    ["Completed", data.completedOrders],
    ["New enquiries", data.newEnquiries],
    ["Open bulk enquiries", data.newBulk],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="admin-stats">
        {stats.map(([label, value]) => (
          <p className="admin-stat" key={label}>
            <strong>{value}</strong>
            {label}
          </p>
        ))}
      </div>
      <h2>Low stock</h2>
      {data.lowStockItems?.length ? (
        <ul>
          {data.lowStockItems.map((item) => (
            <li key={item.id}><Link to={`/admin/products/${item.id}`}>{item.name}</Link> · {item.stock} left</li>
          ))}
        </ul>
      ) : <p>No products are sitting on the low-stock line.</p>}
      <h2>Out of stock</h2>
      {data.outOfStockItems?.length ? (
        <ul>
          {data.outOfStockItems.map((item) => (
            <li key={item.id}><Link to={`/admin/products/${item.id}`}>{item.name}</Link></li>
          ))}
        </ul>
      ) : <p>No products are out of stock.</p>}
      <h2>Recent orders</h2>
      {data.recentOrders.length === 0 ? <p>No orders yet.</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td><Link to={`/admin/orders/${order.id}`}>{order.publicId}</Link></td>
                  <td>{order.customer.name}</td>
                  <td>{formatINR(order.total)}</td>
                  <td>{orderLabel[order.status] || order.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2>Recent bulk enquiries</h2>
      {data.recentBulk?.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>When</th><th>From</th><th>Request</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.recentBulk.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.created_at).toLocaleString("en-IN")}</td>
                  <td><Link to="/admin/bulk">{item.name}</Link></td>
                  <td>{item.message}</td>
                  <td>{enquiryLabel[item.status] || item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p>No bulk enquiries yet.</p>}
      <h2>Recent enquiries</h2>
      {data.recentEnquiries.length === 0 ? <p>No enquiries yet.</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>When</th><th>From</th><th>Type</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.recentEnquiries.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.created_at).toLocaleString("en-IN")}</td>
                  <td>{item.name}</td>
                  <td>{item.kind === "bulk" ? "Bulk order" : "Contact"}</td>
                  <td>{enquiryLabel[item.status] || item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
