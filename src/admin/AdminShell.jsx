import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { formatINR } from "../lib/money";

function Icon({ name }) {
  const common = { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true" };
  if (name === "overview") return <svg {...common}><rect x="3" y="3" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="13" y="3" width="8" height="5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="13" y="10" width="8" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="3" y="13" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "analytics") return <svg {...common}><path d="M4 19V5M4 19h16" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 15l3-4 3 2 5-6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "sales") return <svg {...common}><path d="M4 7h16l-1.2 11H5.2L4 7z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M9 7V5h6v2" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "payment") return <svg {...common}><rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M3 10h18" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "refund") return <svg {...common}><path d="M7 8H5a3 3 0 0 0-3 3v0a3 3 0 0 0 3 3h2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M17 8h2a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3h-2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 12h8" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "invoice") return <svg {...common}><path d="M7 3h8l4 4v14H7z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M15 3v4h4M10 12h6M10 16h6" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "return") return <svg {...common}><path d="M4 12a8 8 0 1 0 2.3-5.6" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M4 4v5h5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "notification") return <svg {...common}><path d="M6 16V10a6 6 0 1 1 12 0v6l1.5 2H4.5L6 16z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 19a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "setting") return <svg {...common}><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "products") return <svg {...common}><path d="M4 8l8-4 8 4-8 4-8-4z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M4 12l8 4 8-4M4 16l8 4 8-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.6" /></svg>;
  return <svg {...common}><circle cx="12" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M5 19c1.4-3 3.8-4.5 7-4.5S17.6 16 19 19" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
}

const groups = [
  {
    title: "Main menu",
    items: [
      { to: "/admin", label: "Overview", icon: "overview", end: true },
      { to: "/admin/analytics", label: "Analytics", icon: "analytics" },
      { to: "/admin/sales", label: "Sales", icon: "sales" },
    ],
  },
  {
    title: "Transaction",
    items: [
      { to: "/admin/payments", label: "Payment", icon: "payment" },
      { to: "/admin/refunds", label: "Refund", icon: "refund" },
      { to: "/admin/invoices", label: "Invoice", icon: "invoice" },
      { to: "/admin/returns", label: "Return", icon: "return" },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { to: "/admin/products", label: "Products", icon: "products" },
      { to: "/admin/collections", label: "Homepage", icon: "overview" },
      { to: "/admin/inventory", label: "Inventory", icon: "products" },
      { to: "/admin/orders", label: "Orders", icon: "sales" },
      { to: "/admin/enquiries", label: "Customer enquiries", icon: "notification" },
      { to: "/admin/bulk", label: "Bulk enquiries", icon: "invoice" },
    ],
  },
  {
    title: "General",
    items: [
      { to: "/admin/notifications", label: "Notification", icon: "notification" },
      { to: "/admin/settings", label: "Setting", icon: "setting" },
    ],
  },
];

function AdminSearch() {
  const navigate = useNavigate();
  const root = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState({ products: [], orders: [], customers: [] });

  useEffect(() => {
    function onPointer(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setHits({ products: [], orders: [], customers: [] });
      return undefined;
    }
    const timer = window.setTimeout(() => {
      api(`/api/admin/search?q=${encodeURIComponent(q)}`).then(setHits).catch(() => setHits({ products: [], orders: [], customers: [] }));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  const empty = query.trim() && !hits.products.length && !hits.orders.length && !hits.customers.length;

  return (
    <div className="desk-search" ref={root}>
      <Icon name="search" />
      <input
        aria-label="Search the desk"
        placeholder="Search products, orders, customers"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key === "Enter" && hits.products[0]) {
            setOpen(false);
            navigate(`/admin/products/${hits.products[0].id}`);
          }
        }}
      />
      {open && query.trim() ? (
        <div className="desk-suggest" role="listbox">
          {empty ? <p>No products, orders or customers match.</p> : null}
          {hits.products.map((item) => (
            <button key={`p-${item.id}`} type="button" onClick={() => { setOpen(false); navigate(`/admin/products/${item.id}`); }}>
              <span>Product</span>{item.name}
            </button>
          ))}
          {hits.orders.map((item) => (
            <button key={`o-${item.id}`} type="button" onClick={() => { setOpen(false); navigate(`/admin/orders/${item.id}`); }}>
              <span>Order</span>{item.publicId} · {item.name} · {formatINR(item.total)}
            </button>
          ))}
          {hits.customers.map((item) => (
            <button key={`c-${item.email}`} type="button" onClick={() => { setOpen(false); navigate(`/admin/orders/${item.orderId}`); }}>
              <span>Customer</span>{item.name} · {item.email}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AdminShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const profile = useRef(null);
  const mainRef = useRef(null);
  const sideRef = useRef(null);
  const [admin, setAdmin] = useState(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useLayoutEffect(() => {
    const main = mainRef.current;
    if (main) main.scrollTop = 0;
    const side = sideRef.current;
    if (!side || !/^\/admin\/products\/.+/.test(pathname)) return;
    side.scrollTop = 0;
    side.querySelector("a.active")?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  useEffect(() => {
    document.title = "Desk · Seido Organics";
    document.body.classList.add("is-desk");
    return () => document.body.classList.remove("is-desk");
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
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

  useEffect(() => {
    function onPointer(event) {
      if (!profile.current?.contains(event.target)) setMenu(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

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

  const date = now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const time = now.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" });

  return (
    <div className="admin-app">
      {open ? <button type="button" className="desk-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} /> : null}
      <header className="desk-top">
        <button type="button" className={open ? "desk-burger is-open" : "desk-burger"} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <span /><span /><span />
        </button>
        <img src="/brand/logo-dark.png" alt="Seido Organics" />
        <time dateTime={now.toISOString()}>{date}<strong>{time}</strong></time>
        <AdminSearch />
        <div className="desk-profile" ref={profile}>
          <button type="button" aria-label="Admin profile" aria-expanded={menu} onClick={() => setMenu((value) => !value)}>
            <Icon name="profile" />
          </button>
          {menu ? (
            <div className="desk-profile-menu">
              <p>{admin.email}</p>
              <NavLink to="/admin/settings" onClick={() => setMenu(false)}>Account settings</NavLink>
              <button type="button" onClick={logout}>Logout</button>
            </div>
          ) : null}
        </div>
      </header>
      <aside className={open ? "admin-side is-open" : "admin-side"} ref={sideRef}>
        <p className="desk-brand">Seido desk</p>
        <nav aria-label="Admin">
          {groups.map((group) => (
            <div key={group.title}>
              <p>{group.title}</p>
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}>
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button type="button" className="desk-logout" onClick={logout}>Logout</button>
      </aside>
      <div className="admin-main" ref={mainRef}>
        <Outlet />
      </div>
    </div>
  );
}
