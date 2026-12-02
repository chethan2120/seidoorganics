import { loadEnv } from "./env.js";
import { db, hashPassword } from "./db.js";

loadEnv();

const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = String(process.env.ADMIN_PASSWORD || "");
if (!email || password.length < 7) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env. The password needs at least 7 characters.");
  process.exit(1);
}

const existing = db.prepare("SELECT id FROM admins WHERE email = ?").get(email);
if (existing) {
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(hashPassword(password), existing.id);
  db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(existing.id);
  console.log(`Password updated for ${email}. Existing admin sessions were signed out.`);
} else {
  db.prepare("INSERT INTO admins (email, password_hash, role, created_at) VALUES (?, ?, 'admin', ?)").run(
    email,
    hashPassword(password),
    new Date().toISOString()
  );
  console.log(`Administrator created for ${email}.`);
}
