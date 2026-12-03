import { useState } from "react";
import { Link } from "react-router-dom";

const points = [
  {
    title: "Carefully selected ingredients",
    text: "Wheat, rice, spices, honey, jaggery and dry fruits. Each one is listed with its pack and its price.",
    image: "/images/look/why-grains.jpg",
    alt: "Bowls of wheat berries and white rice on a wooden table",
  },
  {
    title: "Quality you can trust",
    text: "The food is named, the pack is clear, and a claim stays off the page until it is confirmed.",
    image: "/images/look/why-spices.jpg",
    alt: "Turmeric, cumin and black pepper in small bowls",
  },
  {
    title: "Natural goodness",
    text: "The grain, the seed, the comb and the nut stay close to what they are, for the ordinary pot.",
    image: "/images/look/why-honey.jpg",
    alt: "A bowl of honey with almonds and cashews",
  },
  {
    title: "Freshness and care",
    text: "Each product is shown as it is packed, so the listing stays plain enough to read at a glance.",
    image: "/images/look/why-care.jpg",
    alt: "Paper sacks of grain beside a bowl of flour",
  },
  {
    title: "Delivered to your home",
    text: "The pantry is packed for the kitchen at home. A delivery area will be stated when orders can actually be sent.",
    image: "/images/look/field-kitchen.jpg",
    alt: "Rice and a copper pot on a home kitchen counter",
  },
];

export function WhySeido({ titleId = "why-title" }) {
  const [index, setIndex] = useState(0);
  const point = points[index];

  return (
    <section className="why-pick" id="why-seido" aria-labelledby={titleId}>
      <div>
        <p className="eyebrow">Why Seido</p>
        <div className="why-pick-list" role="tablist" aria-label="Why Seido">
          {points.map((item, i) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={i === index ? "is-on" : ""}
              onClick={() => setIndex(i)}
            >
              <em>{String(i + 1).padStart(2, "0")}</em>
              <span>{item.title}</span>
            </button>
          ))}
        </div>
        <div className="why-pick-copy" key={point.title}>
          <h2 id={titleId}>{point.title}</h2>
          <p>{point.text}</p>
          <Link className="btn" to="/about">Discover our story</Link>
        </div>
      </div>
      <figure className="why-pick-figure">
        {points.map((item, i) => (
          <img key={item.image} className={i === index ? "is-on" : ""} src={item.image} alt={i === index ? item.alt : ""} />
        ))}
      </figure>
    </section>
  );
}
