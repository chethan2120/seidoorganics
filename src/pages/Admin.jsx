import { useState } from "react";
import { categories } from "../data/catalogue";
import { adminLogin } from "../data/site";
import { useCatalogue } from "../context/CatalogueContext";
import { listCheckoutDrafts, listContactDrafts } from "../lib/integrations";
import { formatINR } from "../lib/money";
import { Seo } from "../components/Seo";

const SESSION = "seido-admin";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function shelfOf(product) {
  if (product.featured) return "pantry";
  if (product.bestseller) return "best";
  return "shop";
}

const empty = {
  slug: "",
  name: "",
  category: "wheat",
  samplePrice: "",
  samplePack: "1 kg",
  stock: "24",
  summary: "",
  image: "/images/flour-wheat.jpg",
  alt: "Product photograph",
  shelf: "shop",
};

export function Admin() {
  const { products, saveProduct, removeProduct } = useCatalogue();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION) === "yes");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("products");
  const [draft, setDraft] = useState(null);
  const [notice, setNotice] = useState("");
  const [orders, setOrders] = useState(() => listCheckoutDrafts());
  const [messages, setMessages] = useState(() => listContactDrafts());

  function login(event) {
    event.preventDefault();
    if (email.trim().toLowerCase() === adminLogin.email && password === adminLogin.password) {
      sessionStorage.setItem(SESSION, "yes");
      setAuthed(true);
      setError("");
      return;
    }
    setError("Those details do not match the local sign-in.");
  }

  function logout() {
    sessionStorage.removeItem(SESSION);
    setAuthed(false);
  }

  function edit(product) {
    setNotice("");
    setDraft({
      slug: product.slug,
      name: product.name,
      category: product.category,
      samplePrice: String(product.samplePrice),
      samplePack: product.samplePack,
      stock: String(product.stock ?? 0),
      summary: product.summary || "",
      image: product.image,
      alt: product.alt || product.name,
      shelf: shelfOf(product),
    });
    setTab("products");
  }

  function onFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 700000) {
      setNotice("Choose an image under 700 KB. Larger files cannot be kept in this browser.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((current) => (current ? { ...current, image: String(reader.result), alt: file.name } : current));
      setNotice("");
    };
    reader.readAsDataURL(file);
  }

  function save(event) {
    event.preventDefault();
    if (!draft) return;
    const name = draft.name.trim();
    const price = Number(draft.samplePrice);
    const stock = Number(draft.stock);
    const slug = draft.slug || slugify(name);
    if (name.length < 2) {
      setNotice("Enter the product name.");
      return;
    }
    if (!slug) {
      setNotice("The name needs letters or numbers so it can have an address.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setNotice("Enter a price of zero or more.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setNotice("Quantity must be a whole number, zero or more.");
      return;
    }
    const taken = products.some((product) => product.slug === slug && product.slug !== draft.slug);
    if (taken) {
      setNotice("Another product already uses that name.");
      return;
    }
    saveProduct({
      slug,
      name,
      category: draft.category,
      samplePrice: price,
      samplePack: draft.samplePack.trim() || "1 pack",
      stock,
      summary: draft.summary.trim() || "Listed from the admin panel.",
      detail: "Listed from the admin panel.",
      image: draft.image,
      alt: draft.alt || name,
      featured: draft.shelf === "pantry",
      bestseller: draft.shelf === "best",
    });
    setDraft(null);
    setNotice(`${name} is saved on this device.`);
  }

  function remove(product) {
    if (!window.confirm(`Remove ${product.name} from the catalogue on this device?`)) return;
    removeProduct(product.slug);
    if (draft?.slug === product.slug) setDraft(null);
  }

  return (
    <section className="plain-page admin-page">
      <Seo title="Admin · Seido Organics" description="Local sign-in for the Seido Organics catalogue, orders and messages on this device." />
      <div className="wrap">
        <p className="eyebrow">Admin</p>
        <h1>The desk.</h1>
        <p className="quiet">
          Sign-in, products, orders and contact messages stay in this browser. A server is not connected, so another computer will not see them, and nothing here is a payment.
        </p>
        {authed ? (
          <>
            <div className="admin-bar">
              <div className="chip-row" role="tablist" aria-label="Admin sections">
                <button type="button" className={tab === "products" ? "is-on" : undefined} onClick={() => setTab("products")}>Products</button>
                <button type="button" className={tab === "orders" ? "is-on" : undefined} onClick={() => { setOrders(listCheckoutDrafts()); setTab("orders"); }}>Orders</button>
                <button type="button" className={tab === "messages" ? "is-on" : undefined} onClick={() => { setMessages(listContactDrafts()); setTab("messages"); }}>Messages</button>
              </div>
              <button type="button" className="btn btn-line" onClick={logout}>Log out</button>
            </div>
            {notice ? <p className="form-ok" role="status">{notice}</p> : null}
            {tab === "products" ? (
              <>
                <div className="admin-actions">
                  <button type="button" className="btn" onClick={() => { setDraft({ ...empty }); setNotice(""); }}>Add a product</button>
                </div>
                {draft ? (
                  <form className="stack-form admin-form" onSubmit={save}>
                    <label>Name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
                    <label>
                      Category
                      <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
                        {categories.map((category) => (
                          <option key={category.slug} value={category.slug}>{category.name}</option>
                        ))}
                      </select>
                    </label>
                    <div className="split-fields">
                      <label>Price (₹)<input inputMode="decimal" value={draft.samplePrice} onChange={(event) => setDraft({ ...draft, samplePrice: event.target.value })} /></label>
                      <label>Pack<input value={draft.samplePack} onChange={(event) => setDraft({ ...draft, samplePack: event.target.value })} /></label>
                    </div>
                    <div className="split-fields">
                      <label>Quantity<input inputMode="numeric" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} /></label>
                      <label>
                        Shelf
                        <select value={draft.shelf} onChange={(event) => setDraft({ ...draft, shelf: event.target.value })}>
                          <option value="pantry">The pantry</option>
                          <option value="best">Best selling</option>
                          <option value="shop">Shop only</option>
                        </select>
                      </label>
                    </div>
                    <label>Short description<textarea rows="3" value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} /></label>
                    <label>
                      Photograph
                      <input type="file" accept="image/*" onChange={onFile} />
                    </label>
                    {draft.image ? <img className="admin-preview" src={draft.image} alt="" /> : null}
                    <div className="admin-actions">
                      <button className="btn" type="submit">Save product</button>
                      <button className="btn btn-line" type="button" onClick={() => setDraft(null)}>Cancel</button>
                    </div>
                  </form>
                ) : null}
                <div className="admin-table">
                  {products.map((product) => (
                    <article key={product.slug}>
                      <img src={product.image} alt="" />
                      <div>
                        <strong>{product.name}</strong>
                        <p>{formatINR(product.samplePrice)} · {product.samplePack} · Qty {product.stock}</p>
                        <p>{shelfOf(product) === "pantry" ? "The pantry" : shelfOf(product) === "best" ? "Best selling" : "Shop only"}</p>
                      </div>
                      <div className="admin-actions">
                        <button type="button" className="btn btn-line" onClick={() => edit(product)}>Edit</button>
                        <button type="button" className="btn btn-line" onClick={() => remove(product)}>Remove</button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : null}
            {tab === "orders" ? (
              orders.length === 0 ? <p>No order requests are stored on this device yet.</p> : (
                <div className="admin-list">
                  {orders.map((order) => (
                    <article key={order.reference}>
                      <p className="eyebrow">{order.reference} · {new Date(order.createdAt).toLocaleString("en-IN")}</p>
                      <h2>{order.customer?.name || "Order request"}</h2>
                      <p>{order.customer?.phone} · {order.customer?.email}</p>
                      <p>{[order.customer?.address, order.customer?.city, order.customer?.state, order.customer?.pin].filter(Boolean).join(", ")}</p>
                      <ul>
                        {(order.items || []).map((item) => (
                          <li key={`${item.name}-${item.pack}`}>{item.name} · {item.pack} × {item.qty} · {formatINR(item.price)}</li>
                        ))}
                      </ul>
                      <p>Subtotal {formatINR(order.subtotal || 0)}. Payment is not connected.</p>
                      {order.notes ? <p>Note: {order.notes}</p> : null}
                    </article>
                  ))}
                </div>
              )
            ) : null}
            {tab === "messages" ? (
              messages.length === 0 ? <p>No contact messages are stored on this device yet.</p> : (
                <div className="admin-list">
                  {messages.map((message) => (
                    <article key={message.createdAt + message.email}>
                      <p className="eyebrow">{new Date(message.createdAt).toLocaleString("en-IN")}</p>
                      <h2>{message.name}</h2>
                      <p>{message.phone} · {message.email}</p>
                      <p>{message.message}</p>
                    </article>
                  ))}
                </div>
              )
            ) : null}
          </>
        ) : (
          <form className="stack-form admin-form" onSubmit={login}>
            <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button className="btn" type="submit">Log in</button>
          </form>
        )}
      </div>
    </section>
  );
}
