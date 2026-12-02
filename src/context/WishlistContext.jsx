import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useCatalogue } from "./CatalogueContext";

const WishlistContext = createContext(null);
const KEY = "seido-wishlist";

function readList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string");
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { getProduct } = useCatalogue();
  const [ids, setIds] = useState(readList);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids]);

  const api = useMemo(() => {
    const items = ids.map((id) => getProduct(id)).filter(Boolean);

    function has(id) {
      return ids.includes(id);
    }

    function toggle(product) {
      const id = product.slug || product;
      setIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    }

    function remove(id) {
      setIds((prev) => prev.filter((item) => item !== id));
    }

    return { ids, items, count: items.length, has, toggle, remove };
  }, [ids, getProduct]);

  return <WishlistContext.Provider value={api}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist must be used within WishlistProvider");
  return value;
}
