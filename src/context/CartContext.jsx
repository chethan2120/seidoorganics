import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useCatalogue } from "./CatalogueContext";

const CartContext = createContext(null);
const KEY = "seido-cart";

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.id && item.qty > 0);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { getProduct } = useCatalogue();
  const [lines, setLines] = useState(readCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines]);

  const api = useMemo(() => {
    const items = lines
      .map((line) => {
        const slug = String(line.id).split("::")[0];
        const product = getProduct(slug);
        if (!product) return null;
        const variantId = String(line.id).includes("::") ? String(line.id).split("::")[1] : "";
        const variant = variantId ? (product.variants || []).find((item) => String(item.id) === variantId) : null;
        if (variantId && !variant) return null;
        const unitPrice = variant ? variant.price : product.samplePrice;
        const pack = variant ? variant.label : product.samplePack;
        return { ...line, product, variant, unitPrice, pack };
      })
      .filter(Boolean);

    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

    function limitFor(product, variant) {
      if (product && product.trackStock === false) return 20;
      const stock = Number(variant ? variant.stock : product?.stock);
      const cap = Number.isFinite(stock) ? stock : 20;
      return Math.max(0, Math.min(20, cap));
    }

    function add(product, qty = 1, variant) {
      const limit = limitFor(product, variant);
      if (limit < 1) return;
      const id = variant ? `${product.slug}::${variant.id}` : product.slug;
      setLines((prev) => {
        const found = prev.find((line) => line.id === id);
        if (found) {
          return prev.map((line) => (line.id === id ? { ...line, qty: Math.min(limit, line.qty + qty) } : line));
        }
        return [...prev, { id, qty: Math.min(limit, qty) }];
      });
    }

    function setQty(id, qty) {
      const slug = String(id).split("::")[0];
      const product = getProduct(slug);
      const variantId = String(id).includes("::") ? String(id).split("::")[1] : "";
      const variant = variantId ? (product?.variants || []).find((item) => String(item.id) === variantId) : null;
      const limit = limitFor(product, variant);
      setLines((prev) => {
        if (qty <= 0) return prev.filter((line) => line.id !== id);
        return prev.map((line) => (line.id === id ? { ...line, qty: Math.min(limit || 20, qty) } : line));
      });
    }

    function remove(id) {
      setLines((prev) => prev.filter((line) => line.id !== id));
    }

    function clear() {
      setLines([]);
    }

    return { items, count, subtotal, add, setQty, remove, clear, drawerOpen, openDrawer, closeDrawer };
  }, [lines, drawerOpen, openDrawer, closeDrawer, getProduct]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
