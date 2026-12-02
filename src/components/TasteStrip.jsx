import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";

const labels = {
  wheat: "Wheat",
  rice: "Rice",
  spices: "Spices",
  honey: "Honey",
  "dry-fruits": "Dry fruits",
  essentials: "Essentials",
};

export function TasteStrip() {
  return (
    <section className="taste" aria-labelledby="taste-title">
      <div className="wrap">
        <h2 id="taste-title">Taste the range</h2>
        <div className="taste-circles">
          {categories.map((category) => (
            <Link key={category.slug} to={`/shop?category=${category.slug}`}>
              <img src={category.image} alt="" />
              <span>{labels[category.slug] || category.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
