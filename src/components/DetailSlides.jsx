import { useEffect, useState } from "react";

const slides = [
  {
    tone: "ivory",
    text: "Whole wheat atta for the daily roti, and the grain it is milled from.",
    left: { src: "/images/flour-scoop.jpg", alt: "A metal scoop resting in whole wheat flour" },
    right: { src: "/images/flour-wheat.jpg", alt: "A close view of whole wheat berries" },
  },
  {
    tone: "sage",
    text: "Basmati and brown rice, kept for the everyday pot.",
    left: { src: "/images/basmati.jpg", alt: "Long grain white rice in a bowl" },
    right: { src: "/images/brown-rice.jpg", alt: "A close view of unpolished brown rice grains" },
  },
  {
    tone: "honey",
    text: "Turmeric, cumin, pepper and cinnamon. Seeds, bark and powder for the pan.",
    left: { src: "/images/turmeric-powder.jpg", alt: "Ground turmeric in a small bowl beside fresh turmeric roots" },
    right: { src: "/images/peppercorns.jpg", alt: "Whole black peppercorns in a stone bowl" },
  },
  {
    tone: "forest",
    text: "Honey and jaggery, with almonds, cashews and raisins for the tin.",
    left: { src: "/images/jar-honey-2.jpg", alt: "A glass jar of honey beside an orange and blossoms" },
    right: { src: "/images/almonds.jpg", alt: "A close pile of whole almonds" },
  },
];

export function DetailSlides() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, [paused, index]);

  function step(direction) {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  }

  function onPointerUp(event) {
    const start = Number(event.currentTarget.dataset.x || "");
    if (!start) return;
    const delta = event.clientX - start;
    event.currentTarget.dataset.x = "";
    if (delta > 48) step(-1);
    else if (delta < -48) step(1);
  }

  return (
    <section
      className="detail-slides"
      aria-roledescription="carousel"
      aria-label="Product details"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPaused(false);
      }}
    >
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">The range</p>
            <h2>Food, shown as it is.</h2>
          </div>
        </div>
        <div
          className="detail-dots"
          role="tablist"
          aria-label="Choose a product detail"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              step(1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              step(-1);
            }
          }}
        >
          {slides.map((slide, i) => (
            <button
              key={slide.text}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Detail ${i + 1} of ${slides.length}`}
              className={i === index ? `is-on tone-${slide.tone}` : `tone-${slide.tone}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <div
          className="detail-stage"
          onPointerDown={(event) => {
            event.currentTarget.dataset.x = String(event.clientX);
          }}
          onPointerUp={onPointerUp}
          onPointerCancel={(event) => {
            event.currentTarget.dataset.x = "";
          }}
        >
          <article key={slides[index].text} className={`detail-card tone-${slides[index].tone} is-on`}>
            <img className="detail-side" src={slides[index].left.src} alt={slides[index].left.alt} />
            <p>{slides[index].text}</p>
            <img className="detail-side" src={slides[index].right.src} alt={slides[index].right.alt} />
          </article>
        </div>
      </div>
    </section>
  );
}
