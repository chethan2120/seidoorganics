import { Link } from "react-router-dom";
import { categories } from "../data/catalogue";
import { Reveal } from "./Reveal";

export function PantryFind() {
  return (
    <section className="pantry-find" id="categories" aria-labelledby="pantry-find-title">
      <div className="pantry-find-head">
        <div>
          <p className="eyebrow">Build your pantry</p>
          <h2 id="pantry-find-title">Shop by what you cook.</h2>
        </div>
        <p>Six parts of the range. Each one opens the same shop, already filtered.</p>
      </div>
      <div className="pantry-mosaic">
        {categories.map((category, index) => (
          <Reveal key={category.slug} as="div" className={`pantry-slot pantry-slot-${category.slug}`} delay={index * 60}>
            <Link to={`/shop?category=${category.slug}`}>
              <img src={category.image} alt="" />
              <span>
                <strong>{category.name}</strong>
                <em>{category.text}</em>
                <b>Explore category</b>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
