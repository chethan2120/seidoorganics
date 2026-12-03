/* Previous Why Seido mosaic, kept so this redesign can be removed. Not imported by the app. */
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const notes = [
  {
    area: "grains",
    title: "Carefully selected ingredients",
    text: "Wheat, rice, spices, honey, jaggery and dry fruits. Each one is listed with its pack and its price.",
    image: "/images/look/why-grains.jpg",
    alt: "Bowls of wheat berries and white rice on a wooden table",
  },
  {
    area: "spices",
    title: "Quality you can trust",
    text: "The food is named, the pack is clear, and a claim stays off the page until it is confirmed.",
    image: "/images/look/why-spices.jpg",
    alt: "Turmeric, cumin and black pepper in small bowls",
  },
  {
    area: "honey",
    title: "Natural goodness",
    text: "The grain, the seed, the comb and the nut stay close to what they are, for the ordinary pot.",
    image: "/images/look/why-honey.jpg",
    alt: "A bowl of honey with almonds and cashews",
  },
  {
    area: "care",
    title: "Freshness and care",
    text: "Each product is shown as it is packed, so the listing stays plain enough to read at a glance.",
    image: "/images/look/why-care.jpg",
    alt: "Plain paper sacks of grain beside a bowl of flour",
  },
];

export function WhySeido({ titleId = "why-title" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-in");
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("is-in");
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="why-board" id="why-seido" aria-labelledby={titleId} ref={ref}>
      <div className="why-board-head">
        <div>
          <p className="eyebrow">Why Seido</p>
          <h2 id={titleId}>Goodness you can trust.</h2>
        </div>
        <p>Four notes on the pantry. Named food, a clear pack, and no claim that has not been confirmed.</p>
        <Link className="btn" to="/about">Discover our story</Link>
      </div>
      <div className="why-mosaic">
        {notes.map((note) => (
          <figure className={`why-tile why-tile-${note.area}`} key={note.area}>
            <img src={note.image} alt={note.alt} />
            <figcaption>
              <strong>{note.title}</strong>
              <span>{note.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
