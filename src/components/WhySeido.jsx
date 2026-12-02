import { useState } from "react";
import { Link } from "react-router-dom";
import { PromiseMarks } from "./PromiseMarks";

const reasons = [
  {
    n: "01",
    title: "Carefully selected ingredients",
    text: "We focus on thoughtfully selected food ingredients for everyday goodness.",
    more: "Wheat, rice, spices, honey, jaggery and dry fruits, each listed with its pack and its price.",
    image: "/images/spices-bowls.jpg",
    alt: "Ground spices and whole seeds arranged on spoons",
    to: "/shop/spices",
  },
  {
    n: "02",
    title: "Quality you can trust",
    text: "We believe quality should be at the heart of everything we offer.",
    more: "The intention is a calmer shelf: named food, a clear pack, and no claim that has not been confirmed.",
    image: "/images/flour-wheat.jpg",
    alt: "A close view of whole wheat berries",
    to: "/shop",
  },
  {
    n: "03",
    title: "Natural goodness",
    text: "Discover ingredients that bring nature closer to your everyday meals.",
    more: "The grain, the seed, the comb and the nut stay close to what they are, for the ordinary pot.",
    image: "/images/honeycomb.jpg",
    alt: "Golden honey dripping from a wooden dipper into an open jar",
    to: "/shop/honey",
  },
  {
    n: "04",
    title: "Freshness and care",
    text: "Every product deserves careful handling and thoughtful presentation.",
    more: "Each card shows the food as it is packed, so the listing stays plain enough to read at a glance.",
    image: "/images/bread-flour.jpg",
    alt: "Loaves of bread and wheat ears on a floured wooden table",
    to: "/shop/wheat",
  },
  {
    n: "05",
    title: "Delivered to your home",
    text: "Enjoy convenient access to the foods you love.",
    more: "Browse the pantry from your own kitchen, then write to the desk when you are ready to ask about an order.",
    image: "/images/jar-honey-2.jpg",
    alt: "A glass jar of honey beside an orange and blossoms",
    to: "/shop",
  },
];

export function WhySeido() {
  const [active, setActive] = useState(0);
  const reason = reasons[active];

  return (
    <section className="why-panel why-choose" aria-labelledby="why-title">
      <div className="wrap">
        <header className="why-choose-head">
          <p className="eyebrow">Why choose us</p>
          <h2 id="why-title">Goodness you can trust</h2>
          <p>From carefully selected ingredients to the goodness delivered to your home, discover what makes us different.</p>
        </header>
        <div className="why-choose-grid">
          <article className="why-feature" id="why-panel" role="tabpanel" aria-labelledby={`why-tab-${reason.n}`}>
            <img key={reason.image} src={reason.image} alt={reason.alt} />
            <div className="why-feature-copy">
              <p className="eyebrow on-dark">{reason.n}</p>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
              <p>{reason.more}</p>
              <Link className="why-explore" to={reason.to}>
                Explore this <i aria-hidden="true">→</i>
              </Link>
            </div>
          </article>
          <div className="why-picks" role="tablist" aria-label="Why choose Seido">
            {reasons.map((item, index) => (
              <button
                key={item.n}
                type="button"
                role="tab"
                id={`why-tab-${item.n}`}
                aria-selected={index === active}
                aria-controls="why-panel"
                className={index === active ? "is-on" : undefined}
                onClick={() => setActive(index)}
              >
                <span>{item.n}</span>
                <span>
                  <strong>{item.title}</strong>
                  {index === active ? <em>{item.text}</em> : null}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="why-marks">
          <PromiseMarks />
        </div>
      </div>
    </section>
  );
}
