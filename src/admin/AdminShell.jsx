import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

const links = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/collections", label: "Homepage" },
  { to: "/admin/inventory", label: "Inventory" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/enquiries", label: "Customer Enquiries" },
  { to: "/admin/bulk", label: "Bulk Enquiries" },
  { to: "/admin/settings", label: "Settings" },
];

export function AdminShell() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.title = "Desk · Seido Organics";
  }, []);

  useEffect(() => {
    let cancelled = false;
    api("/api/admin/me")
      .then((data) => {
        if (!cancelled) setAdmin(data.admin);
      })
      .catch(() => {
        if (!cancelled) navigate("/admin/login", { replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function logout() {
    await api("/api/admin/logout", { method: "POST" });
    navigate("/admin/login", { replace: true });
  }

  if (!admin) {
    return (
      <section className="plain-page">
        <p className="wrap">Checking the desk…</p>
      </section>
    );
  }

  return (
    <div className="admin-app">
      <button className="btn admin-menu" type="button" onClick={() => setOpen((value) => !value)}>
        {open ? "Close menu" : "Menu"}
      </button>
      <aside className={open ? "admin-side is-open" : "admin-side"}>
        <p className="eyebrow on-dark">Seido desk</p>
        <p className="admin-who">{admin.email}</p>
        <nav aria-label="Admin">
          {links.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}>
              {item.label}
            </NavLink>
          ))}
          <button type="button" onClick={logout}>Logout</button>
        </nav>
      </aside>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
