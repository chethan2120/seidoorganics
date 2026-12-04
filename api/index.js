import app from "../server/index.js";

export const config = {
  api: { bodyParser: false },
};

function originalPath(req) {
  const header = req.headers["x-forwarded-uri"] || req.headers["x-invoke-path"] || req.headers["x-vercel-original-path"] || "";
  return Array.isArray(header) ? header[0] : header;
}

export default function handler(req, res) {
  const url = req.url || "/";
  const path = url.split("?")[0];
  if (path === "/api" || path === "/api/" || path === "/api/index") {
    const forwarded = originalPath(req);
    if (forwarded.startsWith("/api/")) {
      const query = url.includes("?") ? url.slice(url.indexOf("?")) : "";
      req.url = forwarded.includes("?") ? forwarded : `${forwarded}${query}`;
    }
  }
  return app(req, res);
}
