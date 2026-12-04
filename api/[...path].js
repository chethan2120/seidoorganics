import app from "../server/index.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  const parts = req.query?.path;
  if (Array.isArray(parts) && req.url && !req.url.startsWith("/api") && !req.url.startsWith("/uploads")) {
    const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
    req.url = `/api/${parts.map((part) => encodeURIComponent(part)).join("/")}${query}`;
  }
  return app(req, res);
}
