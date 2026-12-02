import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { ProductCard } from "../components/ProductCard";
import { Seo } from "../components/Seo";

export function Wishlist() {
  const { items } = useWishlist();

  return (
    <>
      <Seo title="Wishlist · Seido Organics" description="Products you have saved from the Seido Organics pantry." />
      <section className="plain-page">
        <div className="wrap">
          <p className="eyebrow">Saved</p>
          <h1>Wishlist.</h1>
          {items.length === 0 ? (
            <div className="empty">
              <p>Nothing is saved yet. Mark a product with the heart to keep it here.</p>
              <Link className="btn" to="/shop">
                Browse the pantry
              </Link>
            </div>
          ) : (
            <div className="product-grid">
              {items.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
