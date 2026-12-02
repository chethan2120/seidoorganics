import { Reveal } from "./Reveal";

const rows = [
  {
    title: "Close to the ingredient",
    image: "/images/hero-field.jpg",
    alt: "A golden wheat field in low evening light",
    text: [
      "Seido Organics starts with food that can be named for what it is: wheat, rice, a spice, honey, a dry fruit. The approach is natural food kept close to the ingredient, rather than a catalogue dressed in claims the company cannot yet stand behind.",
      "Quality, here, means a clear name and a real weight on the pack, and cooking that still belongs in an ordinary kitchen. The field is the beginning of that idea. A specific farm is named only when Seido can stand behind the name.",
    ],
  },
  {
    title: "Said only when it is true",
    image: "/images/cumin.jpg",
    alt: "A close view of dried cumin seeds",
    flip: true,
    text: [
      "Honesty is the harder part of the work. A certificate, a grower, or a health promise is not written until the paperwork is in hand. Until then the page says what is known, and what is still open.",
      "Responsible sourcing follows the same rule. Ingredients are chosen because a kitchen can account for them, not because a story about a distant farm sounds complete. When a mill, a lot, or a standard can be named, it will be named.",
    ],
  },
  {
    title: "Within reach of a household",
    image: "/images/honeycomb-drip.jpg",
    alt: "Honey dripping from a piece of honeycomb",
    text: [
      "Organic food should be something a household can keep, not a closed circle. The company begins in Village Mehma, Ferozepur, with staples an Indian kitchen already cooks: roti, rice, a spoon of honey, a pinch of turmeric.",
      "The longer view is a wider map. That remains an ambition, labelled as one. Food that is plain and accurate in Punjab should still be plain and accurate if it travels.",
    ],
  },
];

export function PhilosophyEssay() {
  return (
    <section className="philosophy-essay" aria-labelledby="philosophy-title">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">Our philosophy</p>
          <h2 id="philosophy-title">Natural food, said plainly.</h2>
          <p className="essay-lead">
            Accessible organic food, chosen with care, and described only as far as the facts allow.
          </p>
        </Reveal>
        {rows.map((row) => (
          <Reveal key={row.title}>
            <article className={row.flip ? "essay-row is-flip" : "essay-row"}>
              <figure>
                <img src={row.image} alt={row.alt} width="960" height="720" loading="lazy" />
              </figure>
              <div>
                <h3>{row.title}</h3>
                {row.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
