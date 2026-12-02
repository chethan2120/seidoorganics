import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { products as sampleProducts } from "../data/catalogue";
import { api } from "../lib/api";

const CatalogueContext = createContext(null);
const bestSlugs = new Set(["whole-wheat-grain", "brown-rice", "black-pepper", "cinnamon", "jaggery", "cashews"]);

function withBase(path) {
  if (!path || /^(https?:|data:)/.test(path)) return path || "";
  const base = import.meta.env.BASE_URL || "/";
  if (path.startsWith(base)) return path;
  return `${base}${String(path).replace(/^\//, "")}`;
}

function presentSample() {
  return sampleProducts.map((product) => ({
    ...product,
    image: withBase(product.image),
    stock: 24,
    status: "active",
    bestseller: bestSlugs.has(product.slug),
    images: [{ id: "main", path: withBase(product.image), alt: product.alt, isMain: true }],
  }));
}

function presentLive(product) {
  return {
    ...product,
    image: withBase(product.image),
    images: (product.images || []).map((image) => ({ ...image, path: withBase(image.path) })),
  };
}

export function CatalogueProvider({ children }) {
  const { pathname } = useLocation();
  const [products, setProducts] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    return api("/api/products")
      .then((data) => {
        setProducts((data.products || []).map(presentLive));
        setError("");
      })
      .catch((err) => {
        if (import.meta.env.BASE_URL !== "/") {
          setProducts(presentSample());
          setError("");
          return;
        }
        setError(err.message || "The pantry could not be loaded.");
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    refresh();
  }, [pathname, refresh]);

  const value = useMemo(() => {
    function getProduct(slug) {
      return products.find((product) => product.slug === slug) || null;
    }
    return { products, getProduct, ready, error, refresh };
  }, [products, ready, error, refresh]);

  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  const value = useContext(CatalogueContext);
  if (!value) throw new Error("useCatalogue must be used within CatalogueProvider");
  return value;
}
