import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { existsSync, mkdirSync, unlinkSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { products as catalogueSeed } from "../src/data/catalogue.js";
import { brand } from "../src/data/site.js";
import { chargeBreakdown } from "../src/lib/totals.js";
import { loadEnv } from "./env.js";

loadEnv();

const root = process.cwd();
export const dataDir = process.env.VERCEL ? path.join("/tmp", "seido-data") : path.join(root, "data");
export const uploadDir = path.join(dataDir, "uploads");
mkdirSync(uploadDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, "seido.sqlite"));
db.exec("PRAGMA foreign_keys = ON");
db.exec("PRAGMA journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reset_tokens (
    id INTEGER PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    token_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    detail TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    compare_price INTEGER,
    stock INTEGER NOT NULL DEFAULT 0,
    sku TEXT NOT NULL DEFAULT '',
    pack TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    ingredients TEXT NOT NULL DEFAULT '',
    storage TEXT NOT NULL DEFAULT '',
    usage_text TEXT NOT NULL DEFAULT '',
    featured INTEGER NOT NULL DEFAULT 0,
    bestseller INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS product_images (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    path TEXT NOT NULL,
    alt TEXT NOT NULL DEFAULT '',
    is_main INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    public_id TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pin TEXT NOT NULL,
    country TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    internal_notes TEXT NOT NULL DEFAULT '',
    subtotal INTEGER NOT NULL,
    delivery_charge INTEGER NOT NULL,
    total INTEGER NOT NULL,
    stock_applied INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    pack TEXT NOT NULL,
    qty INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    image TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    internal_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const orderColumns = db.prepare("PRAGMA table_info(orders)").all();
if (!orderColumns.some((column) => column.name === "tax_amount")) {
  db.exec("ALTER TABLE orders ADD COLUMN tax_amount INTEGER NOT NULL DEFAULT 0");
}

const productColumns = db.prepare("PRAGMA table_info(products)").all();
if (!productColumns.some((column) => column.name === "bestseller_sort")) {
  db.exec("ALTER TABLE products ADD COLUMN bestseller_sort INTEGER NOT NULL DEFAULT 0");
}
if (!productColumns.some((column) => column.name === "featured_sort")) {
  db.exec("ALTER TABLE products ADD COLUMN featured_sort INTEGER NOT NULL DEFAULT 0");
}
if (!productColumns.some((column) => column.name === "new_arrival")) {
  db.exec("ALTER TABLE products ADD COLUMN new_arrival INTEGER NOT NULL DEFAULT 0");
}
if (!productColumns.some((column) => column.name === "new_arrival_sort")) {
  db.exec("ALTER TABLE products ADD COLUMN new_arrival_sort INTEGER NOT NULL DEFAULT 0");
}

function addColumn(table, name, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((column) => column.name === name)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${definition}`);
  }
}

addColumn("products", "nutrition", "nutrition TEXT NOT NULL DEFAULT ''");
addColumn("products", "origin", "origin TEXT NOT NULL DEFAULT ''");
addColumn("products", "certifications", "certifications TEXT NOT NULL DEFAULT ''");
addColumn("products", "quality", "quality TEXT NOT NULL DEFAULT ''");
addColumn("products", "seo_title", "seo_title TEXT NOT NULL DEFAULT ''");
addColumn("products", "seo_description", "seo_description TEXT NOT NULL DEFAULT ''");
addColumn("products", "highlights", "highlights TEXT NOT NULL DEFAULT ''");
addColumn("products", "related_slugs", "related_slugs TEXT NOT NULL DEFAULT ''");
addColumn("products", "bundle_slugs", "bundle_slugs TEXT NOT NULL DEFAULT ''");
addColumn("products", "low_stock", "low_stock INTEGER NOT NULL DEFAULT 0");
addColumn("products", "track_stock", "track_stock INTEGER NOT NULL DEFAULT 1");
addColumn("order_items", "variant_id", "variant_id INTEGER");

db.exec(`
  CREATE TABLE IF NOT EXISTS product_variants (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    sku TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    compare_price INTEGER,
    stock INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0,
    enabled INTEGER NOT NULL DEFAULT 1
  );
`);
addColumn("product_variants", "enabled", "enabled INTEGER NOT NULL DEFAULT 1");

db.exec(`
  CREATE TABLE IF NOT EXISTS stock_adjustments (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL,
    previous INTEGER NOT NULL,
    next INTEGER NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    actor TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
`);

const bestSlugs = new Set(["whole-wheat-grain", "brown-rice", "black-pepper", "cinnamon", "jaggery", "cashews"]);

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(String(password), salt, 64);
  const prev = Buffer.from(hash, "hex");
  if (next.length !== prev.length) return false;
  return timingSafeEqual(next, prev);
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function seedAdmin() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM admins").get().n;
  if (count > 0) return;
  const email = String(process.env.ADMIN_EMAIL || "seido@gmail.com").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "demo123");
  if (!email || password.length < 7) {
    console.warn("No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart the server.");
    return;
  }
  db.prepare("INSERT INTO admins (email, password_hash, role, created_at) VALUES (?, ?, 'admin', ?)").run(
    email,
    hashPassword(password),
    new Date().toISOString()
  );
  console.log(`Administrator created for ${email}.`);
}

function seedSettings() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM settings").get().n;
  if (count > 0) return;
  const values = {
    contactEmail: brand.emails[0] || "",
    contactEmail2: brand.emails[1] || "",
    phoneName: brand.phones[0]?.name || "",
    phone: brand.phones[0]?.display || "",
    phoneName2: brand.phones[1]?.name || "",
    phone2: brand.phones[1]?.display || "",
    whatsappName: brand.whatsappName || "",
    whatsapp: brand.whatsapp || "",
    orderWhatsapp: brand.orderWhatsapp || "",
    address: brand.addressLines.join("\n"),
    deliveryCharge: "0",
    taxPercent: "0",
    lowStockThreshold: "5",
  };
  const insert = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  for (const [key, value] of Object.entries(values)) insert.run(key, value);
}

function seedProducts() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM products").get().n;
  if (count > 0) return;
  const now = new Date().toISOString();
  const insert = db.prepare(`
    INSERT INTO products (
      slug, name, category, summary, detail, price, compare_price, stock, sku, pack, status,
      ingredients, storage, usage_text, featured, bestseller, created_at, updated_at
    ) VALUES (?, ?, ?, ?, '', ?, NULL, 24, '', ?, 'active', '', '', '', ?, ?, ?, ?)
  `);
  const image = db.prepare(
    "INSERT INTO product_images (product_id, path, alt, is_main, sort) VALUES (?, ?, ?, 1, 0)"
  );
  for (const product of catalogueSeed) {
    const result = insert.run(
      product.slug,
      product.name,
      product.category,
      product.summary || "",
      product.samplePrice,
      product.samplePack,
      product.featured ? 1 : 0,
      bestSlugs.has(product.slug) ? 1 : 0,
      now,
      now
    );
    image.run(Number(result.lastInsertRowid), product.image, product.alt || product.name);
  }
}

function ensureSetting(key, value) {
  const row = db.prepare("SELECT key FROM settings WHERE key = ?").get(key);
  if (!row) db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(key, value);
}

seedAdmin();
seedSettings();
seedProducts();
ensureSetting("showBestsellers", "1");
ensureSetting("showNewArrivals", "1");
ensureSetting("showFeatured", "1");

export function transaction(work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* the transaction is already closed */
    }
    throw error;
  }
}

export const CATEGORIES = ["wheat", "rice", "spices", "honey", "dry-fruits", "essentials"];
export const PRODUCT_STATUSES = ["active", "draft", "inactive", "archived"];
export const ORDER_STATUSES = ["new", "confirmed", "processing", "shipped", "delivered", "cancelled"];
export const ENQUIRY_STATUSES = ["new", "progress", "contacted", "completed", "resolved"];
const STOCK_HELD = new Set(["confirmed", "processing", "shipped", "delivered"]);

export function imagesFor(productId) {
  return db
    .prepare("SELECT id, path, alt, is_main AS isMain, sort FROM product_images WHERE product_id = ? ORDER BY sort, id")
    .all(productId)
    .map((row) => ({ id: row.id, path: row.path, alt: row.alt, isMain: Boolean(row.isMain), sort: row.sort }));
}

function variantsFor(productId) {
  return db
    .prepare("SELECT id, label, sku, price, compare_price AS comparePrice, stock, sort, enabled FROM product_variants WHERE product_id = ? ORDER BY sort, id")
    .all(productId)
    .map((row) => ({
      id: row.id,
      label: row.label,
      sku: row.sku,
      price: row.price,
      comparePrice: row.comparePrice,
      stock: row.stock,
      sort: row.sort,
      enabled: row.enabled !== 0,
    }));
}

function slugList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function lineList(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export function presentProduct(row, { includeDisabled = true } = {}) {
  if (!row) return null;
  const images = imagesFor(row.id);
  const main = images.find((item) => item.isMain) || images[0];
  const variants = variantsFor(row.id).filter((item) => includeDisabled || item.enabled);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    summary: row.summary,
    detail: row.detail,
    samplePrice: row.price,
    comparePrice: row.compare_price,
    samplePack: row.pack,
    stock: row.stock,
    sku: row.sku,
    status: row.status,
    ingredients: row.ingredients,
    storage: row.storage,
    usage: row.usage_text,
    nutrition: row.nutrition || "",
    origin: row.origin || "",
    certifications: row.certifications || "",
    quality: row.quality || "",
    seoTitle: row.seo_title || "",
    seoDescription: row.seo_description || "",
    highlights: lineList(row.highlights),
    relatedSlugs: slugList(row.related_slugs),
    bundleSlugs: slugList(row.bundle_slugs),
    lowStock: Number(row.low_stock) || 0,
    trackStock: row.track_stock !== 0,
    featured: Boolean(row.featured),
    bestseller: Boolean(row.bestseller),
    newArrival: Boolean(row.new_arrival),
    featuredSort: Number(row.featured_sort) || 0,
    bestsellerSort: Number(row.bestseller_sort) || 0,
    newArrivalSort: Number(row.new_arrival_sort) || 0,
    createdAt: row.created_at || "",
    updatedAt: row.updated_at || "",
    image: main?.path || "",
    alt: main?.alt || row.name,
    images,
    variants,
  };
}

function productRow(id) {
  return db.prepare("SELECT * FROM products WHERE id = ?").get(id);
}

export function getProductBySlug(slug, { admin = false } = {}) {
  const row = db.prepare("SELECT * FROM products WHERE slug = ?").get(slug);
  if (!row) return null;
  if (!admin && row.status !== "active") return null;
  return presentProduct(row, { includeDisabled: admin });
}

export function listProducts({ admin = false } = {}) {
  const rows = admin
    ? db.prepare("SELECT * FROM products ORDER BY name COLLATE NOCASE").all()
    : db.prepare("SELECT * FROM products WHERE status = 'active' ORDER BY name COLLATE NOCASE").all();
  return rows.map((row) => presentProduct(row, { includeDisabled: admin }));
}

export function getSettings() {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  const bag = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    contactEmail: bag.contactEmail || "",
    contactEmail2: bag.contactEmail2 || "",
    phoneName: bag.phoneName || "",
    phone: bag.phone || "",
    phoneName2: bag.phoneName2 || "",
    phone2: bag.phone2 || "",
    whatsappName: bag.whatsappName || "",
    whatsapp: bag.whatsapp || "",
    orderWhatsapp: bag.orderWhatsapp || "",
    address: bag.address || "",
    deliveryCharge: Number(bag.deliveryCharge) || 0,
    taxPercent: Number(bag.taxPercent) || 0,
    lowStockThreshold: Number(bag.lowStockThreshold) || 0,
    showBestsellers: bag.showBestsellers !== "0",
    showNewArrivals: bag.showNewArrivals !== "0",
    showFeatured: bag.showFeatured !== "0",
  };
}

function phoneRecord(name, display) {
  const digits = String(display || "").replace(/\D/g, "");
  const tel = digits.length === 10 ? `+91${digits}` : digits ? `+${digits}` : "";
  return { name, tel, display };
}

export function publicSettings() {
  const settings = getSettings();
  const addressLines = settings.address.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return {
    emails: [settings.contactEmail, settings.contactEmail2].filter(Boolean),
    phones: [phoneRecord(settings.phoneName, settings.phone), phoneRecord(settings.phoneName2, settings.phone2)].filter((item) => item.display),
    addressLines,
    mapsQuery: addressLines.join(", "),
    whatsapp: String(settings.whatsapp || "").replace(/\D/g, ""),
    whatsappName: settings.whatsappName,
    orderWhatsapp: String(settings.orderWhatsapp || "").replace(/\D/g, ""),
    deliveryCharge: settings.deliveryCharge,
    taxPercent: settings.taxPercent,
    showBestsellers: settings.showBestsellers,
    showNewArrivals: settings.showNewArrivals,
    showFeatured: settings.showFeatured,
  };
}

export function saveSettings(input) {
  const current = getSettings();
  const next = { ...current, ...input };
  next.deliveryCharge = Math.max(0, Math.round(Number(next.deliveryCharge) || 0));
  next.taxPercent = Math.min(100, Math.max(0, Math.round((Number(next.taxPercent) || 0) * 10) / 10));
  next.lowStockThreshold = Math.max(0, Math.round(Number(next.lowStockThreshold) || 0));
  const update = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  for (const [key, value] of Object.entries(next)) update.run(key, String(value ?? ""));
  return getSettings();
}

function cleanText(value, max) {
  return String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);
}

function cleanLine(value, max) {
  return cleanText(String(value ?? "").replace(/[\r\n]+/g, " "), max);
}

function cleanSlugList(value) {
  const list = Array.isArray(value) ? value : String(value || "").split(",");
  return [...new Set(list.map((item) => slugify(item)).filter(Boolean))].slice(0, 8).join(",");
}

function moneyField(value, name, errors, label) {
  if (value === "" || value === null || value === undefined) return null;
  const amount = Number(value);
  if (!Number.isInteger(amount) || amount < 0 || amount > 1000000) {
    errors[name] = label;
    return null;
  }
  return amount;
}

function readVariants(body, errors) {
  if (!Array.isArray(body.variants)) return [];
  const variants = [];
  body.variants.slice(0, 12).forEach((item) => {
    const label = cleanLine(item?.label, 40);
    if (!label) return;
    const enabled = !(item.enabled === false || item.enabled === 0 || item.enabled === "0" || item.enabled === "false");
    if (!enabled && (item.price === "" || item.price === null || item.price === undefined)) return;
    if (enabled && (item.price === "" || item.price === null || item.price === undefined)) {
      errors.variants = "Each enabled pack needs a whole-rupee price.";
      return;
    }
    const price = Number(item.price);
    const stock = Number(item.stock);
    if (!Number.isInteger(price) || price < 0 || price > 1000000) errors.variants = "Each pack option needs a whole-rupee price.";
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) errors.variants = "Each pack option needs a stock quantity of 0 or more.";
    const compare = item.comparePrice === "" || item.comparePrice === null || item.comparePrice === undefined ? null : Number(item.comparePrice);
    if (compare !== null && (!Number.isInteger(compare) || compare < 0 || compare > 1000000)) {
      errors.variants = "Each pack option needs a whole-rupee MRP, or a blank MRP.";
    }
    variants.push({
      id: Number(item.id) || 0,
      label,
      sku: cleanLine(item.sku, 40),
      price,
      compare,
      stock,
      enabled,
    });
  });
  return variants;
}

export function productInput(body) {
  const name = cleanLine(body.name, 140);
  const category = cleanLine(body.category, 40);
  const status = cleanLine(body.status, 20) || "draft";
  const price = Number(body.price ?? body.samplePrice);
  const stock = Number(body.stock);
  const pack = cleanLine(body.pack ?? body.samplePack, 40);
  const errors = {};
  if (name.length < 2) errors.name = "Enter the product name.";
  if (!CATEGORIES.includes(category)) errors.category = "Choose a category.";
  if (!PRODUCT_STATUSES.includes(status)) errors.status = "Choose a status.";
  if (!Number.isInteger(price) || price < 0 || price > 1000000) errors.price = "Enter a whole-rupee price.";
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) errors.stock = "Enter a stock quantity of 0 or more.";
  if (!pack) errors.pack = "Enter the pack size.";
  const compare = moneyField(body.comparePrice, "comparePrice", errors, "Enter a whole-rupee MRP, or leave it blank.");
  const lowStock = Math.max(0, Math.min(100000, Math.round(Number(body.lowStock) || 0)));
  if (body.lowStock !== undefined && body.lowStock !== "" && !Number.isInteger(Number(body.lowStock))) {
    errors.lowStock = "Enter a whole-number low-stock threshold.";
  }
  const variants = readVariants(body, errors);
  if (Object.keys(errors).length) {
    const error = new Error("Check the product fields.");
    error.status = 400;
    error.fields = errors;
    throw error;
  }
  const explicitFlags = body.featured !== undefined || body.bestseller !== undefined || body.newArrival !== undefined;
  const flagged = (value) => value === true || value === 1 || value === "1" || value === "true";
  const shelf = body.shelf || (body.featured ? "pantry" : body.bestseller ? "best" : body.newArrival ? "new" : "shop");
  return {
    name,
    category,
    summary: cleanText(body.summary, 400),
    detail: cleanText(body.detail, 4000),
    price,
    compare,
    stock,
    sku: cleanText(body.sku, 40),
    pack,
    status,
    ingredients: cleanText(body.ingredients, 2000),
    storage: cleanText(body.storage, 1000),
    usage: cleanText(body.usage, 1000),
    nutrition: cleanText(body.nutrition, 2000),
    origin: cleanText(body.origin, 1000),
    certifications: cleanText(body.certifications, 1000),
    quality: cleanText(body.quality, 1000),
    seoTitle: cleanLine(body.seoTitle, 140),
    seoDescription: cleanText(body.seoDescription, 300),
    highlights: lineList(Array.isArray(body.highlights) ? body.highlights.join("\n") : body.highlights).join("\n"),
    relatedSlugs: cleanSlugList(body.relatedSlugs),
    bundleSlugs: cleanSlugList(body.bundleSlugs),
    lowStock,
    trackStock: body.trackStock === false || body.trackStock === 0 || body.trackStock === "0" ? 0 : 1,
    featured: explicitFlags ? (flagged(body.featured) ? 1 : 0) : shelf === "pantry" ? 1 : 0,
    bestseller: explicitFlags ? (flagged(body.bestseller) ? 1 : 0) : shelf === "best" ? 1 : 0,
    newArrival: explicitFlags ? (flagged(body.newArrival) ? 1 : 0) : shelf === "new" ? 1 : 0,
    slug: slugify(body.slug || ""),
    variants,
  };
}

function saveVariants(productId, variants) {
  const existing = db.prepare("SELECT id FROM product_variants WHERE product_id = ?").all(productId).map((row) => row.id);
  const keep = [];
  const update = db.prepare(
    "UPDATE product_variants SET label = ?, sku = ?, price = ?, compare_price = ?, stock = ?, sort = ?, enabled = ? WHERE id = ? AND product_id = ?"
  );
  const insert = db.prepare(
    "INSERT INTO product_variants (product_id, label, sku, price, compare_price, stock, sort, enabled) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  variants.forEach((variant, index) => {
    const enabled = variant.enabled === false ? 0 : 1;
    if (variant.id && existing.includes(variant.id)) {
      update.run(variant.label, variant.sku, variant.price, variant.compare, variant.stock, index, enabled, variant.id, productId);
      keep.push(variant.id);
      return;
    }
    const result = insert.run(productId, variant.label, variant.sku, variant.price, variant.compare, variant.stock, index, enabled);
    keep.push(Number(result.lastInsertRowid));
  });
  for (const id of existing) {
    if (!keep.includes(id)) db.prepare("DELETE FROM product_variants WHERE id = ? AND product_id = ?").run(id, productId);
  }
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function uniqueSlug(base, ignoreId) {
  let slug = base || "product";
  let n = 2;
  while (true) {
    const row = db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
    if (!row || row.id === ignoreId) return slug;
    slug = `${base}-${n++}`;
  }
}

export function createProduct(body) {
  const input = productInput(body);
  const now = new Date().toISOString();
  const slug = uniqueSlug(input.slug || slugify(input.name));
  const result = db.prepare(`
    INSERT INTO products (
      slug, name, category, summary, detail, price, compare_price, stock, sku, pack, status,
      ingredients, storage, usage_text, nutrition, origin, certifications, quality, seo_title, seo_description,
      highlights, related_slugs, bundle_slugs, low_stock, track_stock, featured, bestseller, new_arrival, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    slug, input.name, input.category, input.summary, input.detail, input.price, input.compare, input.stock,
    input.sku, input.pack, input.status, input.ingredients, input.storage, input.usage, input.nutrition, input.origin,
    input.certifications, input.quality, input.seoTitle, input.seoDescription, input.highlights, input.relatedSlugs,
    input.bundleSlugs, input.lowStock, input.trackStock, input.featured, input.bestseller, input.newArrival, now, now
  );
  const id = Number(result.lastInsertRowid);
  saveVariants(id, input.variants);
  return presentProduct(productRow(id));
}

export function updateProduct(id, body) {
  const current = productRow(id);
  if (!current) return null;
  const input = productInput({ ...presentProduct(current), ...body, price: body.price ?? body.samplePrice ?? current.price });
  const slug = uniqueSlug(input.slug || slugify(input.name), id);
  recordStock(id, current.stock, input.stock, "Saved from the product form", "");
  db.prepare(`
    UPDATE products SET
      slug = ?, name = ?, category = ?, summary = ?, detail = ?, price = ?, compare_price = ?, stock = ?, sku = ?,
      pack = ?, status = ?, ingredients = ?, storage = ?, usage_text = ?, nutrition = ?, origin = ?, certifications = ?,
      quality = ?, seo_title = ?, seo_description = ?, highlights = ?, related_slugs = ?, bundle_slugs = ?,
      low_stock = ?, track_stock = ?, featured = ?, bestseller = ?, new_arrival = ?, updated_at = ?
    WHERE id = ?
  `).run(
    slug, input.name, input.category, input.summary, input.detail, input.price, input.compare, input.stock, input.sku,
    input.pack, input.status, input.ingredients, input.storage, input.usage, input.nutrition, input.origin,
    input.certifications, input.quality, input.seoTitle, input.seoDescription, input.highlights, input.relatedSlugs,
    input.bundleSlugs, input.lowStock, input.trackStock, input.featured, input.bestseller, input.newArrival, new Date().toISOString(), id
  );
  saveVariants(id, input.variants);
  return presentProduct(productRow(id));
}

function recordStock(productId, previous, next, note, actor) {
  if (Number(previous) === Number(next)) return;
  db.prepare(
    "INSERT INTO stock_adjustments (product_id, previous, next, note, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(productId, previous, next, cleanText(note, 240), cleanText(actor, 160), new Date().toISOString());
}

export function updateStock(id, stock, meta = {}) {
  const qty = Number(stock);
  if (!Number.isInteger(qty) || qty < 0 || qty > 100000) {
    const error = new Error("Enter a stock quantity of 0 or more.");
    error.status = 400;
    throw error;
  }
  const current = productRow(id);
  if (!current) return null;
  recordStock(id, current.stock, qty, meta.note || "Stock adjustment", meta.actor || "");
  db.prepare("UPDATE products SET stock = ?, updated_at = ? WHERE id = ?").run(qty, new Date().toISOString(), id);
  return presentProduct(productRow(id));
}

export function listStockHistory(productId) {
  const params = [];
  let sql = "SELECT s.id, s.product_id AS productId, p.name, s.previous, s.next, s.note, s.actor, s.created_at AS createdAt FROM stock_adjustments s JOIN products p ON p.id = s.product_id";
  if (productId) {
    sql += " WHERE s.product_id = ?";
    params.push(productId);
  }
  sql += " ORDER BY s.id DESC LIMIT 40";
  return db.prepare(sql).all(...params);
}

export function saveCollections(body) {
  const items = Array.isArray(body.products) ? body.products : [];
  const now = new Date().toISOString();
  transaction(() => {
    const update = db.prepare(
      "UPDATE products SET featured = ?, bestseller = ?, new_arrival = ?, featured_sort = ?, bestseller_sort = ?, new_arrival_sort = ?, updated_at = ? WHERE id = ?"
    );
    for (const item of items) {
      const id = Number(item.id);
      if (!productRow(id)) continue;
      const sort = (value) => Math.max(0, Math.min(99, Math.round(Number(value) || 0)));
      update.run(
        item.featured ? 1 : 0,
        item.bestseller ? 1 : 0,
        item.newArrival ? 1 : 0,
        sort(item.featuredSort),
        sort(item.bestsellerSort),
        sort(item.newArrivalSort),
        now,
        id
      );
    }
    saveSettings({
      showBestsellers: body.showBestsellers ? "1" : "0",
      showNewArrivals: body.showNewArrivals ? "1" : "0",
      showFeatured: body.showFeatured ? "1" : "0",
    });
  });
  return { products: listProducts({ admin: true }), settings: getSettings() };
}

export function releaseUpload(filePath) {
  if (!String(filePath).startsWith("/uploads/")) return;
  const still = db.prepare("SELECT COUNT(*) AS n FROM product_images WHERE path = ?").get(filePath).n;
  if (still) return;
  try {
    unlinkSync(path.join(uploadDir, path.basename(filePath)));
  } catch {
    /* the file was already gone */
  }
}

export function deleteProduct(id) {
  const images = db.prepare("SELECT path FROM product_images WHERE product_id = ?").all(id);
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  if (!result.changes) return false;
  for (const image of images) releaseUpload(image.path);
  return true;
}

export function duplicateProduct(id) {
  const current = presentProduct(productRow(id));
  if (!current) return null;
  const copy = createProduct({
    ...current,
    name: `${current.name} copy`.slice(0, 140),
    slug: `${current.slug}-copy`,
    sku: "",
    status: "draft",
    price: current.samplePrice,
    pack: current.samplePack,
    comparePrice: current.comparePrice ?? "",
    variants: (current.variants || []).map((variant) => ({ ...variant, id: 0, sku: "" })),
  });
  for (const image of current.images || []) addImage(copy.id, image.path, image.alt, image.isMain);
  return presentProduct(productRow(copy.id));
}

export function reorderImages(productId, ids) {
  if (!productRow(productId)) return null;
  const current = imagesFor(productId);
  const order = (Array.isArray(ids) ? ids : []).map(Number).filter((imageId) => current.some((image) => image.id === imageId));
  if (order.length !== current.length || new Set(order).size !== current.length) {
    const error = new Error("Send every image for this product, in the new order.");
    error.status = 400;
    throw error;
  }
  order.forEach((imageId, index) => {
    db.prepare("UPDATE product_images SET sort = ? WHERE id = ? AND product_id = ?").run(index, imageId, productId);
  });
  return presentProduct(productRow(productId));
}

export function updateImageAlt(imageId, alt) {
  const image = imageRow(imageId);
  if (!image) return null;
  db.prepare("UPDATE product_images SET alt = ? WHERE id = ?").run(cleanLine(alt, 180) || image.alt, imageId);
  return presentProduct(productRow(image.product_id));
}

export function addImage(productId, filePath, alt, makeMain) {
  const product = productRow(productId);
  if (!product) return null;
  const count = db.prepare("SELECT COUNT(*) AS n FROM product_images WHERE product_id = ?").get(productId).n;
  if (count >= 6) {
    const error = new Error("A product can have up to 6 images.");
    error.status = 400;
    throw error;
  }
  const sort = count;
  const isMain = makeMain || count === 0 ? 1 : 0;
  if (isMain) db.prepare("UPDATE product_images SET is_main = 0 WHERE product_id = ?").run(productId);
  db.prepare("INSERT INTO product_images (product_id, path, alt, is_main, sort) VALUES (?, ?, ?, ?, ?)").run(
    productId,
    filePath,
    alt || product.name,
    isMain,
    sort
  );
  return presentProduct(productRow(productId));
}

export function replaceImage(imageId, filePath) {
  const image = imageRow(imageId);
  if (!image) return null;
  db.prepare("UPDATE product_images SET path = ? WHERE id = ?").run(filePath, imageId);
  return { product: presentProduct(productRow(image.product_id)), path: image.path };
}

export function imageRow(id) {
  return db.prepare("SELECT * FROM product_images WHERE id = ?").get(id);
}

export function removeImage(imageId) {
  const image = imageRow(imageId);
  if (!image) return null;
  db.prepare("DELETE FROM product_images WHERE id = ?").run(imageId);
  const remaining = imagesFor(image.product_id);
  if (image.is_main && remaining[0]) {
    db.prepare("UPDATE product_images SET is_main = 1 WHERE id = ?").run(remaining[0].id);
  }
  return { product: presentProduct(productRow(image.product_id)), path: image.path };
}

export function setMainImage(imageId) {
  const image = imageRow(imageId);
  if (!image) return null;
  db.prepare("UPDATE product_images SET is_main = 0 WHERE product_id = ?").run(image.product_id);
  db.prepare("UPDATE product_images SET is_main = 1 WHERE id = ?").run(imageId);
  return presentProduct(productRow(image.product_id));
}

function presentOrder(row) {
  if (!row) return null;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(row.id).map((item) => ({
    id: item.id,
    productId: item.product_id,
    name: item.name,
    pack: item.pack,
    qty: item.qty,
    unitPrice: item.unit_price,
    image: item.image,
  }));
  return {
    id: row.id,
    publicId: row.public_id,
    createdAt: row.created_at,
    status: row.status,
    paymentStatus: row.payment_status,
    customer: {
      name: row.customer_name,
      phone: row.phone,
      email: row.email,
      address: row.address,
      city: row.city,
      state: row.state,
      pin: row.pin,
      country: row.country,
    },
    notes: row.notes,
    internalNotes: row.internal_notes,
    subtotal: row.subtotal,
    deliveryCharge: row.delivery_charge,
    tax: Number(row.tax_amount) || 0,
    total: row.total,
    items,
  };
}

export function createOrder({ customer, items, notes, idempotencyKey }) {
  if (idempotencyKey) {
    const existing = db.prepare("SELECT id FROM orders WHERE idempotency_key = ?").get(idempotencyKey);
    if (existing) return { order: presentOrder(db.prepare("SELECT * FROM orders WHERE id = ?").get(existing.id)), created: false };
  }
  return transaction(() => {
    const settings = getSettings();
    const lines = [];
    for (const item of items) {
      const row = db.prepare("SELECT * FROM products WHERE slug = ?").get(item.slug);
      const qty = Number(item.qty);
      if (!row || row.status !== "active") {
        const error = new Error(`${item.slug} is not available to order.`);
        error.status = 400;
        throw error;
      }
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        const error = new Error("Each quantity must be a whole number from 1 to 20.");
        error.status = 400;
        throw error;
      }
      const variantId = Number(item.variantId) || 0;
      const variant = variantId
        ? db.prepare("SELECT * FROM product_variants WHERE id = ? AND product_id = ?").get(variantId, row.id)
        : null;
      if (variantId && !variant) {
        const error = new Error(`${row.name} does not have that pack.`);
        error.status = 400;
        throw error;
      }
      const tracked = row.track_stock !== 0;
      const available = variant ? variant.stock : row.stock;
      if (tracked && qty > available) {
        const error = new Error(`${row.name} has ${available} in stock.`);
        error.status = 409;
        throw error;
      }
      const photo = imagesFor(row.id).find((image) => image.isMain) || imagesFor(row.id)[0];
      lines.push({
        productId: row.id,
        variantId: variant ? variant.id : null,
        name: row.name,
        pack: variant ? variant.label : row.pack,
        qty,
        unitPrice: variant ? variant.price : row.price,
        image: photo?.path || "",
      });
    }
    if (!lines.length) {
      const error = new Error("Add at least one product.");
      error.status = 400;
      throw error;
    }
    const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
    const charges = chargeBreakdown(subtotal, settings);
    const last = db.prepare("SELECT public_id FROM orders ORDER BY id DESC LIMIT 1").get();
    const number = last ? Number(String(last.public_id).replace(/\D/g, "")) + 1 : 1001;
    const result = db.prepare(`
      INSERT INTO orders (
        public_id, created_at, status, payment_status, customer_name, phone, email, address, city, state, pin, country,
        notes, internal_notes, subtotal, delivery_charge, tax_amount, total, stock_applied, idempotency_key
      ) VALUES (?, ?, 'new', 'not_connected', ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, 0, ?)
    `).run(
      `SEIDO-${number}`,
      new Date().toISOString(),
      customer.name,
      customer.phone,
      customer.email,
      customer.address,
      customer.city,
      customer.state,
      customer.pin,
      customer.country,
      notes || "",
      subtotal,
      charges.delivery,
      charges.tax,
      charges.total,
      idempotencyKey || null
    );
    const orderId = Number(result.lastInsertRowid);
    const insert = db.prepare(
      "INSERT INTO order_items (order_id, product_id, variant_id, name, pack, qty, unit_price, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const line of lines) insert.run(orderId, line.productId, line.variantId, line.name, line.pack, line.qty, line.unitPrice, line.image);
    return { order: presentOrder(db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId)), created: true };
  });
}

export function listOrders({ status, q, from, to } = {}) {
  const clauses = [];
  const params = [];
  if (status && ORDER_STATUSES.includes(status)) {
    clauses.push("status = ?");
    params.push(status);
  }
  if (q) {
    clauses.push("(public_id LIKE ? OR customer_name LIKE ? OR phone LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (from) {
    clauses.push("created_at >= ?");
    params.push(from);
  }
  if (to) {
    clauses.push("created_at <= ?");
    params.push(to);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return db.prepare(`SELECT * FROM orders ${where} ORDER BY id DESC`).all(...params).map(presentOrder);
}

export function getOrder(id) {
  return presentOrder(db.prepare("SELECT * FROM orders WHERE id = ?").get(id));
}

function holdEnough(item) {
  if (!item.product_id) return true;
  const product = productRow(item.product_id);
  if (!product) return false;
  if (product.track_stock === 0) return true;
  if (item.variant_id) {
    const variant = db.prepare("SELECT stock FROM product_variants WHERE id = ? AND product_id = ?").get(item.variant_id, item.product_id);
    if (variant) return variant.stock >= item.qty;
  }
  return product.stock >= item.qty;
}

function moveHeldStock(item, direction) {
  if (!item.product_id) return;
  const product = productRow(item.product_id);
  if (!product || product.track_stock === 0) return;
  const now = new Date().toISOString();
  if (item.variant_id) {
    const variant = db.prepare("SELECT id, stock FROM product_variants WHERE id = ? AND product_id = ?").get(item.variant_id, item.product_id);
    if (variant) {
      db.prepare("UPDATE product_variants SET stock = ? WHERE id = ?").run(Math.max(0, variant.stock + direction * item.qty), variant.id);
      db.prepare("UPDATE products SET updated_at = ? WHERE id = ?").run(now, item.product_id);
      return;
    }
  }
  db.prepare("UPDATE products SET stock = ?, updated_at = ? WHERE id = ?").run(Math.max(0, product.stock + direction * item.qty), now, item.product_id);
}

export function updateOrder(id, { status, internalNotes }) {
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!row) return null;
  if (status && !ORDER_STATUSES.includes(status)) {
    const error = new Error("Choose a valid order status.");
    error.status = 400;
    throw error;
  }
  const next = status || row.status;
  return transaction(() => {
    const holds = STOCK_HELD.has(next);
    const held = row.stock_applied === 1;
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(id);
    if (holds && !held) {
      for (const item of items) {
        if (!holdEnough(item)) {
          const error = new Error(`${item.name} does not have enough stock to confirm this order.`);
          error.status = 409;
          throw error;
        }
      }
      for (const item of items) moveHeldStock(item, -1);
      db.prepare("UPDATE orders SET stock_applied = 1 WHERE id = ?").run(id);
    }
    if (!holds && held) {
      for (const item of items) moveHeldStock(item, 1);
      db.prepare("UPDATE orders SET stock_applied = 0 WHERE id = ?").run(id);
    }
    db.prepare("UPDATE orders SET status = ?, internal_notes = ? WHERE id = ?").run(
      next,
      internalNotes === undefined ? row.internal_notes : cleanText(internalNotes, 4000),
      id
    );
    return presentOrder(db.prepare("SELECT * FROM orders WHERE id = ?").get(id));
  });
}

export function createEnquiry({ kind, name, email, phone, subject, message }) {
  const result = db.prepare(
    "INSERT INTO enquiries (kind, name, email, phone, subject, message, status, internal_notes, created_at) VALUES (?, ?, ?, ?, ?, ?, 'new', '', ?)"
  ).run(kind, name, email, phone || "", subject || "", message, new Date().toISOString());
  return db.prepare("SELECT * FROM enquiries WHERE id = ?").get(Number(result.lastInsertRowid));
}

export function listEnquiries({ kind, q, status } = {}) {
  const clauses = [];
  const params = [];
  if (kind) {
    clauses.push("kind = ?");
    params.push(kind);
  }
  if (status && ENQUIRY_STATUSES.includes(status)) {
    clauses.push("status = ?");
    params.push(status);
  }
  if (q) {
    clauses.push("(name LIKE ? OR email LIKE ? OR phone LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return db.prepare(`SELECT * FROM enquiries ${where} ORDER BY id DESC`).all(...params);
}

export function updateEnquiry(id, { status, internalNotes }) {
  const row = db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id);
  if (!row) return null;
  if (status && !ENQUIRY_STATUSES.includes(status)) {
    const error = new Error("Choose a valid enquiry status.");
    error.status = 400;
    throw error;
  }
  db.prepare("UPDATE enquiries SET status = ?, internal_notes = ? WHERE id = ?").run(
    status || row.status,
    internalNotes === undefined ? row.internal_notes : cleanText(internalNotes, 4000),
    id
  );
  return db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id);
}

function istDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

function shiftDay(day, amount) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function validDay(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "")) ? String(value) : "";
}

function fillDays(start, end, rows) {
  const byDay = new Map(rows.map((row) => [row.day, { sales: row.sales, orders: row.orders }]));
  const series = [];
  for (let day = start; day <= end && series.length < 62; day = shiftDay(day, 1)) {
    const hit = byDay.get(day) || { sales: 0, orders: 0 };
    series.push({ label: day, sales: hit.sales, orders: hit.orders });
  }
  return series;
}

export function dashboard({ from = "", to = "" } = {}) {
  const count = (sql, ...params) => db.prepare(sql).get(...params).n;
  const threshold = getSettings().lowStockThreshold;
  const today = istDay();
  const month = today.slice(0, 7);
  const dayExpr = "strftime('%Y-%m-%d', created_at, '+330 minutes')";
  const start = validDay(from) || shiftDay(today, -13);
  const end = validDay(to) || today;
  const rangeStart = start <= end ? start : end;
  const rangeEnd = start <= end ? end : start;
  const salesQuery = db.prepare(
    `SELECT COALESCE(SUM(total), 0) AS n, COUNT(*) AS c FROM orders WHERE status != 'cancelled' AND ${dayExpr} LIKE ?`
  );
  const dayQuery = db.prepare(
    `SELECT COALESCE(SUM(total), 0) AS n, COUNT(*) AS c FROM orders WHERE status != 'cancelled' AND ${dayExpr} = ?`
  );
  const todayRow = dayQuery.get(today);
  const yesterdayRow = dayQuery.get(shiftDay(today, -1));
  const monthRow = salesQuery.get(`${month}%`);
  const [year, monthNumber] = month.split("-").map(Number);
  const previousMonth = istDay(new Date(Date.UTC(year, monthNumber - 2, 1))).slice(0, 7);
  const previousMonthRow = salesQuery.get(`${previousMonth}%`);
  const compare = (current, previous) => (previous.c && previous.n ? Math.round(((current.n - previous.n) / previous.n) * 100) : null);
  const dailyRows = db.prepare(`
    SELECT ${dayExpr} AS day, COALESCE(SUM(total), 0) AS sales, COUNT(*) AS orders
    FROM orders
    WHERE status != 'cancelled' AND ${dayExpr} >= ? AND ${dayExpr} <= ?
    GROUP BY day
  `).all(rangeStart, rangeEnd);
  const weekly = db.prepare(`
    SELECT strftime('%Y-W%W', created_at, '+330 minutes') AS label,
      COALESCE(SUM(total), 0) AS sales, COUNT(*) AS orders
    FROM orders
    WHERE status != 'cancelled' AND ${dayExpr} >= ? AND ${dayExpr} <= ?
    GROUP BY label
    ORDER BY label
  `).all(shiftDay(rangeEnd, -55), rangeEnd);
  const monthly = db.prepare(`
    SELECT strftime('%Y-%m', created_at, '+330 minutes') AS label,
      COALESCE(SUM(total), 0) AS sales, COUNT(*) AS orders
    FROM orders
    WHERE status != 'cancelled' AND ${dayExpr} >= ? AND ${dayExpr} <= ?
    GROUP BY label
    ORDER BY label
  `).all(shiftDay(rangeEnd, -180), rangeEnd);
  const ranked = (order) => db.prepare(`
    SELECT i.name AS name, SUM(i.qty) AS qty, SUM(i.qty * i.unit_price) AS revenue
    FROM order_items i
    JOIN orders o ON o.id = i.order_id
    WHERE o.status != 'cancelled' AND strftime('%Y-%m-%d', o.created_at, '+330 minutes') >= ?
      AND strftime('%Y-%m-%d', o.created_at, '+330 minutes') <= ?
    GROUP BY i.name
    ORDER BY ${order} DESC
    LIMIT 6
  `).all(rangeStart, rangeEnd);
  const categories = db.prepare(`
    SELECT COALESCE(p.category, '') AS category, SUM(i.qty) AS qty, SUM(i.qty * i.unit_price) AS revenue
    FROM order_items i
    JOIN orders o ON o.id = i.order_id
    LEFT JOIN products p ON p.id = i.product_id
    WHERE o.status != 'cancelled' AND strftime('%Y-%m-%d', o.created_at, '+330 minutes') >= ?
      AND strftime('%Y-%m-%d', o.created_at, '+330 minutes') <= ?
    GROUP BY category
    ORDER BY revenue DESC
  `).all(rangeStart, rangeEnd);
  const recentOrders = db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 6").all().map(presentOrder);
  return {
    products: count("SELECT COUNT(*) AS n FROM products"),
    activeProducts: count("SELECT COUNT(*) AS n FROM products WHERE status = 'active'"),
    outOfStock: count("SELECT COUNT(*) AS n FROM products WHERE stock = 0 AND status = 'active'"),
    lowStock: db.prepare("SELECT COUNT(*) AS n FROM products WHERE status = 'active' AND stock > 0 AND stock <= ?").get(threshold).n,
    orders: count("SELECT COUNT(*) AS n FROM orders"),
    pendingOrders: count("SELECT COUNT(*) AS n FROM orders WHERE status = 'new'"),
    processingOrders: count("SELECT COUNT(*) AS n FROM orders WHERE status = 'processing'"),
    completedOrders: count("SELECT COUNT(*) AS n FROM orders WHERE status = 'delivered'"),
    newEnquiries: count("SELECT COUNT(*) AS n FROM enquiries WHERE kind = 'contact' AND status = 'new'"),
    newBulk: count("SELECT COUNT(*) AS n FROM enquiries WHERE kind = 'bulk' AND status IN ('new', 'progress')"),
    recentOrders,
    recentEnquiries: db.prepare("SELECT * FROM enquiries WHERE kind = 'contact' ORDER BY id DESC LIMIT 6").all(),
    recentBulk: db.prepare("SELECT * FROM enquiries WHERE kind = 'bulk' ORDER BY id DESC LIMIT 5").all(),
    lowStockItems: db.prepare("SELECT id, name, stock FROM products WHERE status = 'active' AND stock > 0 AND stock <= ? ORDER BY stock, name LIMIT 8").all(threshold),
    outOfStockItems: db.prepare("SELECT id, name, stock FROM products WHERE status = 'active' AND stock = 0 ORDER BY name LIMIT 8").all(),
    sales: {
      today: todayRow.n,
      todayOrders: todayRow.c,
      month: monthRow.n,
      monthOrders: monthRow.c,
      todayChange: compare(todayRow, yesterdayRow),
      monthChange: compare(monthRow, previousMonthRow),
    },
    hasOrders: count("SELECT COUNT(*) AS n FROM orders WHERE status != 'cancelled'") > 0,
    range: { from: rangeStart, to: rangeEnd },
    series: {
      daily: fillDays(rangeStart, rangeEnd, dailyRows),
      weekly,
      monthly,
    },
    topRevenue: ranked("revenue"),
    topQuantity: ranked("qty"),
    categories: categories.filter((item) => item.category),
    payments: {
      recent: recentOrders.filter((order) => order.paymentStatus === "paid"),
      pending: recentOrders.filter((order) => order.paymentStatus !== "paid" && order.paymentStatus !== "refunded" && order.status !== "cancelled"),
    },
    refunds: db.prepare("SELECT * FROM orders WHERE payment_status = 'refunded' ORDER BY id DESC LIMIT 6").all().map(presentOrder),
    returns: [],
  };
}

export function adminSearch(q) {
  const term = cleanLine(q, 80);
  if (term.length < 1) return { products: [], orders: [], customers: [] };
  const like = `%${term}%`;
  return {
    products: db.prepare("SELECT id, name, slug, sku FROM products WHERE name LIKE ? OR sku LIKE ? ORDER BY name LIMIT 6").all(like, like),
    orders: db.prepare("SELECT id, public_id AS publicId, customer_name AS name, total, status FROM orders WHERE public_id LIKE ? OR customer_name LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT 6").all(like, like, like),
    customers: db.prepare("SELECT customer_name AS name, email, phone, MAX(id) AS orderId FROM orders WHERE customer_name LIKE ? OR email LIKE ? OR phone LIKE ? GROUP BY email ORDER BY orderId DESC LIMIT 6").all(like, like, like),
  };
}

export function fileExistsNote() {
  return existsSync(path.join(dataDir, "seido.sqlite"));
}
