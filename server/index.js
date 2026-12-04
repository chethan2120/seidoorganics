import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readFileSync, unlinkSync } from "node:fs";
import express from "express";
import multer from "multer";
import { loadEnv } from "./env.js";
import {
  ORDER_STATUSES,
  addImage,
  createEnquiry,
  createOrder,
  createProduct,
  adminSearch,
  dashboard,
  db,
  deleteProduct,
  duplicateProduct,
  getOrder,
  getProductBySlug,
  getSettings,
  hashPassword,
  hashToken,
  imageRow,
  listEnquiries,
  listOrders,
  listProducts,
  listStockHistory,
  publicSettings,
  releaseUpload,
  removeImage,
  reorderImages,
  replaceImage,
  saveCollections,
  saveSettings,
  setMainImage,
  updateEnquiry,
  updateImageAlt,
  updateOrder,
  updateProduct,
  updateStock,
  uploadDir,
  verifyPassword,
} from "./db.js";

loadEnv();

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) req._body = true;
  next();
});
app.use(express.json({ limit: "1mb" }));

const attempts = new Map();

function clientIp(req) {
  return req.ip || req.socket.remoteAddress || "local";
}

function tooMany(ip) {
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < 15 * 60 * 1000);
  attempts.set(ip, recent);
  return recent.length >= 8;
}

function noteAttempt(ip) {
  const recent = attempts.get(ip) || [];
  recent.push(Date.now());
  attempts.set(ip, recent);
}

function clearAttempts(ip) {
  attempts.delete(ip);
}

function cookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

function sessionSecret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "seido-desk";
}

function signSession(email) {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const body = `${Buffer.from(email).toString("base64url")}.${exp}`;
  const sig = createHmac("sha256", sessionSecret()).update(body).digest("hex");
  return `${body}.${sig}`;
}

function readSession(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return "";
  const [encoded, exp, sig] = parts;
  const expected = createHmac("sha256", sessionSecret()).update(`${encoded}.${exp}`).digest("hex");
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return "";
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return "";
  try {
    return Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return "";
  }
}

function setSession(res, id, maxAge) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `seido_session=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`);
}

function currentAdmin(req) {
  const email = readSession(cookie(req, "seido_session"));
  if (!email) return null;
  return db.prepare("SELECT id, email, role FROM admins WHERE email = ?").get(email);
}

function requireAdmin(req, res, next) {
  const admin = currentAdmin(req);
  if (!admin || admin.role !== "admin") {
    res.status(401).json({ error: "Sign in as an administrator." });
    return;
  }
  req.admin = admin;
  next();
}

function sendError(res, error) {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? "The desk could not complete that." : error.message, fields: error.fields || undefined });
}

function customerFrom(body) {
  const customer = body.customer || {};
  const phone = String(customer.phone || "").replace(/\s/g, "");
  const errors = {};
  if (String(customer.name || "").trim().length < 2) errors.name = "Enter the full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(customer.email || "").trim())) errors.email = "Enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = "Enter a 10-digit mobile number.";
  if (String(customer.address || "").trim().length < 5) errors.address = "Enter the complete address.";
  if (String(customer.city || "").trim().length < 2) errors.city = "Enter the city.";
  if (String(customer.state || "").trim().length < 2) errors.state = "Enter the state.";
  if (!/^\d{6}$/.test(String(customer.pin || "").trim())) errors.pin = "Enter a 6-digit PIN code.";
  if (String(customer.country || "").trim().length < 2) errors.country = "Enter the country.";
  if (Object.keys(errors).length) {
    const error = new Error("Check the delivery details.");
    error.status = 400;
    error.fields = errors;
    throw error;
  }
  return {
    name: customer.name.trim(),
    email: customer.email.trim().toLowerCase(),
    phone,
    address: customer.address.trim(),
    city: customer.city.trim(),
    state: customer.state.trim(),
    pin: customer.pin.trim(),
    country: customer.country.trim(),
  };
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, callback) => {
      const ext = file.mimetype === "image/png" ? ".png" : file.mimetype === "image/webp" ? ".webp" : ".jpg";
      callback(null, `${randomBytes(16).toString("hex")}${ext}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      callback(new Error("Use a JPEG, PNG or WebP image."));
      return;
    }
    callback(null, true);
  },
});

function looksLikeImage(filePath) {
  const bytes = readFileSync(filePath);
  if (bytes.length < 12) return false;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return true;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

app.use("/uploads", express.static(uploadDir, { index: false, fallthrough: false, dotfiles: "deny" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/products", (req, res) => {
  res.json({ products: listProducts() });
});

app.get("/api/products/:slug", (req, res) => {
  const product = getProductBySlug(req.params.slug);
  if (!product) {
    res.status(404).json({ error: "That product is not on the shelf." });
    return;
  }
  res.json({ product });
});

app.get("/api/settings/public", (req, res) => {
  res.json({ settings: publicSettings() });
});

app.post("/api/orders", (req, res) => {
  try {
    const customer = customerFrom(req.body);
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const result = createOrder({
      customer,
      items,
      notes: String(req.body.notes || "").slice(0, 2000),
      idempotencyKey: String(req.body.idempotencyKey || "").slice(0, 80),
    });
    res.status(result.created ? 201 : 200).json({ order: result.order, created: result.created });
  } catch (error) {
    sendError(res, error);
  }
});

app.post("/api/enquiries", (req, res) => {
  try {
    const kind = req.body.kind === "bulk" ? "bulk" : "contact";
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").replace(/\s/g, "");
    const message = String(req.body.message || "").trim();
    const errors = {};
    if (name.length < 2) errors.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Enter a valid email address.";
    if (phone && !/^[6-9]\d{9}$/.test(phone)) errors.phone = "Enter a 10-digit mobile number.";
    if (kind === "bulk" && !phone) errors.phone = "Enter a 10-digit mobile number.";
    if (message.length < 10) errors.message = "Write a message of at least a sentence.";
    if (Object.keys(errors).length) {
      res.status(400).json({ error: "Check the form.", fields: errors });
      return;
    }
    const enquiry = createEnquiry({
      kind,
      name,
      email,
      phone,
      subject: String(req.body.subject || (kind === "bulk" ? "Bulk order" : "General")).slice(0, 120),
      message: message.slice(0, 4000),
    });
    res.status(201).json({ enquiry: { id: enquiry.id, kind: enquiry.kind, status: enquiry.status, createdAt: enquiry.created_at } });
  } catch (error) {
    sendError(res, error);
  }
});

app.post("/api/admin/login", (req, res) => {
  const ip = clientIp(req);
  if (tooMany(ip)) {
    res.status(429).json({ error: "Too many sign-in attempts. Wait fifteen minutes and try again." });
    return;
  }
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const admin = db.prepare("SELECT * FROM admins WHERE email = ?").get(email);
  if (!admin || !verifyPassword(password, admin.password_hash) || admin.role !== "admin") {
    noteAttempt(ip);
    res.status(401).json({ error: "Those details do not match an administrator account." });
    return;
  }
  clearAttempts(ip);
  setSession(res, signSession(admin.email), 12 * 60 * 60);
  res.json({ admin: { id: admin.id, email: admin.email, role: admin.role } });
});

app.post("/api/admin/logout", (req, res) => {
  setSession(res, "", 0);
  res.json({ ok: true });
});

app.get("/api/admin/me", requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

app.post("/api/admin/password", requireAdmin, (req, res) => {
  const admin = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.admin.id);
  const next = String(req.body.password || "");
  if (!verifyPassword(String(req.body.current || ""), admin.password_hash)) {
    res.status(400).json({ error: "The current password does not match." });
    return;
  }
  if (next.length < 7) {
    res.status(400).json({ error: "Use a password of at least 7 characters." });
    return;
  }
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(hashPassword(next), admin.id);
  res.json({ ok: true });
});

app.post("/api/admin/forgot", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const admin = db.prepare("SELECT id FROM admins WHERE email = ?").get(email);
  if (!process.env.SMTP_HOST) {
    res.status(503).json({
      error: "Password reset email is not available because SMTP is not configured. An administrator who can sign in can change the password in Settings. Otherwise set ADMIN_PASSWORD and run npm run admin:password.",
    });
    return;
  }
  if (admin) {
    const token = randomBytes(32).toString("hex");
    db.prepare("INSERT INTO reset_tokens (admin_id, token_hash, expires_at, used) VALUES (?, ?, ?, 0)").run(
      admin.id,
      hashToken(token),
      new Date(Date.now() + 60 * 60 * 1000).toISOString()
    );
    console.log(`Password reset requested for ${email}. SMTP_HOST is set, but outbound mail is not wired in this server. Token created and kept hashed.`);
  }
  res.status(503).json({ error: "SMTP_HOST is present, but this server does not send mail yet. Use Settings, or npm run admin:password, to change the password." });
});

app.post("/api/admin/reset", (req, res) => {
  const token = String(req.body.token || "");
  const password = String(req.body.password || "");
  if (password.length < 7) {
    res.status(400).json({ error: "Use a password of at least 7 characters." });
    return;
  }
  const row = db.prepare("SELECT * FROM reset_tokens WHERE token_hash = ? AND used = 0").get(hashToken(token));
  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    res.status(400).json({ error: "That reset link is not valid." });
    return;
  }
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(hashPassword(password), row.admin_id);
  db.prepare("UPDATE reset_tokens SET used = 1 WHERE id = ?").run(row.id);
  db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(row.admin_id);
  res.json({ ok: true });
});

app.get("/api/admin/dashboard", requireAdmin, (req, res) => {
  res.json(dashboard({ from: req.query.from, to: req.query.to }));
});

app.get("/api/admin/search", requireAdmin, (req, res) => {
  res.json(adminSearch(req.query.q));
});

app.get("/api/admin/products", requireAdmin, (req, res) => {
  res.json({ products: listProducts({ admin: true }), lowStockThreshold: getSettings().lowStockThreshold });
});

app.post("/api/admin/products", requireAdmin, (req, res) => {
  try {
    res.status(201).json({ product: createProduct(req.body) });
  } catch (error) {
    sendError(res, error);
  }
});

app.patch("/api/admin/products/:id", requireAdmin, (req, res) => {
  try {
    const product = updateProduct(Number(req.params.id), req.body);
    if (!product) {
      res.status(404).json({ error: "That product was not found." });
      return;
    }
    res.json({ product });
  } catch (error) {
    sendError(res, error);
  }
});

app.get("/api/admin/collections", requireAdmin, (req, res) => {
  const settings = getSettings();
  res.json({
    products: listProducts({ admin: true }),
    showBestsellers: settings.showBestsellers,
    showNewArrivals: settings.showNewArrivals,
    showFeatured: settings.showFeatured,
  });
});

app.put("/api/admin/collections", requireAdmin, (req, res) => {
  try {
    res.json(saveCollections(req.body || {}));
  } catch (error) {
    sendError(res, error);
  }
});

app.get("/api/admin/stock-history", requireAdmin, (req, res) => {
  const productId = Number(req.query.productId) || 0;
  res.json({ history: listStockHistory(productId) });
});

app.patch("/api/admin/products/:id/stock", requireAdmin, (req, res) => {
  try {
    const product = updateStock(Number(req.params.id), req.body.stock, {
      note: req.body.note,
      actor: req.admin?.email || "",
    });
    if (!product) {
      res.status(404).json({ error: "That product was not found." });
      return;
    }
    res.json({ product });
  } catch (error) {
    sendError(res, error);
  }
});

app.post("/api/admin/products/:id/duplicate", requireAdmin, (req, res) => {
  try {
    const product = duplicateProduct(Number(req.params.id));
    if (!product) {
      res.status(404).json({ error: "That product was not found." });
      return;
    }
    res.status(201).json({ product });
  } catch (error) {
    sendError(res, error);
  }
});

app.post("/api/admin/products/:id/images/order", requireAdmin, (req, res) => {
  try {
    const product = reorderImages(Number(req.params.id), req.body.ids);
    if (!product) {
      res.status(404).json({ error: "That product was not found." });
      return;
    }
    res.json({ product });
  } catch (error) {
    sendError(res, error);
  }
});

app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  const ok = deleteProduct(Number(req.params.id));
  if (!ok) {
    res.status(404).json({ error: "That product was not found." });
    return;
  }
  res.json({ ok: true });
});

app.post("/api/admin/products/:id/images", requireAdmin, (req, res) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      res.status(400).json({ error: error.message || "The image could not be uploaded." });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Choose an image." });
      return;
    }
    if (!looksLikeImage(req.file.path)) {
      unlinkSync(req.file.path);
      res.status(400).json({ error: "That file is not a JPEG, PNG or WebP image." });
      return;
    }
    try {
      const product = addImage(Number(req.params.id), `/uploads/${req.file.filename}`, req.body.alt, req.body.main === "1");
      if (!product) {
        unlinkSync(req.file.path);
        res.status(404).json({ error: "That product was not found." });
        return;
      }
      res.status(201).json({ product });
    } catch (failure) {
      unlinkSync(req.file.path);
      sendError(res, failure);
    }
  });
});

app.delete("/api/admin/images/:id", requireAdmin, (req, res) => {
  const result = removeImage(Number(req.params.id));
  if (!result) {
    res.status(404).json({ error: "That image was not found." });
    return;
  }
  releaseUpload(result.path);
  res.json({ product: result.product });
});

app.patch("/api/admin/images/:id", requireAdmin, (req, res) => {
  const product = updateImageAlt(Number(req.params.id), req.body.alt);
  if (!product) {
    res.status(404).json({ error: "That image was not found." });
    return;
  }
  res.json({ product });
});

app.post("/api/admin/images/:id/replace", requireAdmin, (req, res) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      res.status(400).json({ error: error.message || "The image could not be uploaded." });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Choose an image." });
      return;
    }
    if (!looksLikeImage(req.file.path)) {
      unlinkSync(req.file.path);
      res.status(400).json({ error: "That file is not a JPEG, PNG or WebP image." });
      return;
    }
    try {
      const result = replaceImage(Number(req.params.id), `/uploads/${req.file.filename}`);
      if (!result) {
        unlinkSync(req.file.path);
        res.status(404).json({ error: "That image was not found." });
        return;
      }
      releaseUpload(result.path);
      res.json({ product: result.product });
    } catch (failure) {
      unlinkSync(req.file.path);
      sendError(res, failure);
    }
  });
});

app.post("/api/admin/images/:id/main", requireAdmin, (req, res) => {
  const product = setMainImage(Number(req.params.id));
  if (!product) {
    res.status(404).json({ error: "That image was not found." });
    return;
  }
  res.json({ product });
});

app.get("/api/admin/orders", requireAdmin, (req, res) => {
  const from = String(req.query.from || "").slice(0, 10);
  const to = String(req.query.to || "").slice(0, 10);
  res.json({
    orders: listOrders({
      status: String(req.query.status || ""),
      q: String(req.query.q || "").trim(),
      from,
      to: to ? `${to}T23:59:59.999Z` : "",
    }),
    statuses: ORDER_STATUSES,
  });
});

app.get("/api/admin/orders/:id", requireAdmin, (req, res) => {
  const order = getOrder(Number(req.params.id));
  if (!order) {
    res.status(404).json({ error: "That order was not found." });
    return;
  }
  res.json({ order });
});

app.patch("/api/admin/orders/:id", requireAdmin, (req, res) => {
  try {
    const order = updateOrder(Number(req.params.id), { status: req.body.status, internalNotes: req.body.internalNotes });
    if (!order) {
      res.status(404).json({ error: "That order was not found." });
      return;
    }
    res.json({ order });
  } catch (error) {
    sendError(res, error);
  }
});

app.get("/api/admin/enquiries", requireAdmin, (req, res) => {
  res.json({
    enquiries: listEnquiries({
      kind: req.query.kind === "bulk" || req.query.kind === "contact" ? req.query.kind : "",
      status: String(req.query.status || ""),
      q: String(req.query.q || "").trim(),
    }),
  });
});

app.patch("/api/admin/enquiries/:id", requireAdmin, (req, res) => {
  try {
    const enquiry = updateEnquiry(Number(req.params.id), { status: req.body.status, internalNotes: req.body.internalNotes });
    if (!enquiry) {
      res.status(404).json({ error: "That enquiry was not found." });
      return;
    }
    res.json({ enquiry });
  } catch (error) {
    sendError(res, error);
  }
});

app.get("/api/admin/settings", requireAdmin, (req, res) => {
  res.json({ settings: getSettings(), smtp: Boolean(process.env.SMTP_HOST) });
});

app.put("/api/admin/settings", requireAdmin, (req, res) => {
  const settings = saveSettings({
    contactEmail: String(req.body.contactEmail || "").trim(),
    contactEmail2: String(req.body.contactEmail2 || "").trim(),
    phoneName: String(req.body.phoneName || "").trim(),
    phone: String(req.body.phone || "").trim(),
    phoneName2: String(req.body.phoneName2 || "").trim(),
    phone2: String(req.body.phone2 || "").trim(),
    whatsappName: String(req.body.whatsappName || "").trim(),
    whatsapp: String(req.body.whatsapp || "").replace(/\D/g, ""),
    orderWhatsapp: String(req.body.orderWhatsapp || "").replace(/\D/g, ""),
    address: String(req.body.address || "").trim(),
    deliveryCharge: req.body.deliveryCharge,
    taxPercent: req.body.taxPercent,
    lowStockThreshold: req.body.lowStockThreshold,
  });
  res.json({ settings });
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "That request is not available." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  sendError(res, error);
});

const port = Number(process.env.API_PORT) || 8787;
if (!process.env.VERCEL) {
  app.listen(port, "127.0.0.1", () => {
    console.log(`Seido API listening on http://127.0.0.1:${port}`);
  });
}

export default app;
