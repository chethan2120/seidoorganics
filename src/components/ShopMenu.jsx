import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";

const collections = [
  { to: "/shop", label: "All products" },
  { to: "/shop?view=bestsellers", label: "Best sellers" },
  { to: "/shop?view=new", label: "New arrivals" },
  { to: "/shop?view=featured", label: "Featured products" },
];

export function ShopMenu({ onNavigate }) {
  return (
    <div className="mega-grid">
      <div>
        <p className="eyebrow">Shop</p>
        <ul>
          {collections.map((item) => (
            <li key={item.to}>
              <Link to={item.to} onClick={onNavigate}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow">Explore</p>
        <ul>
          {categories.map((category) => (
            <li key={category.slug}>
              <Link to={`/shop?category=${category.slug}`} onClick={onNavigate}>
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Link className="mega-feature" to="/shop" onClick={onNavigate}>
        <img src="/images/spices-bowls.jpg" alt="" />
        <div>
          <strong>Discover our collection</strong>
          <p>Explore thoughtfully selected goodness for everyday living.</p>
          <span>Explore shop →</span>
        </div>
      </Link>
    </div>
  );
}
