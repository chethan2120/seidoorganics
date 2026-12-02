import { useEffect } from "react";

export function Seo({ title, description }) {
  useEffect(() => {
    document.title = title || "Seido Organics";
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", description);
    }
  }, [title, description]);
  return null;
}
