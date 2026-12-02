import { Link } from "react-router-dom";
import { Reveal } from "./Reveal";

const notes = [
  {
    id: "roti",
    title: "Roti for the day",
    image: "/images/look/p-atta.jpg",
    alt: "Whole wheat flour with a metal scoop",
    method:
      "Mix whole wheat atta with water and a pinch of salt until a soft dough forms. Rest it, roll it, and cook it on a hot tawa.",
    slugs: ["whole-wheat-atta"],
  },
  {
    id: "pot",
    title: "The everyday pot",
    image: "/images/look/p-basmati.jpg",
    alt: "Long grain rice in a bowl",
    method: "Rinse basmati rice, then simmer it in water until the grains are tender. Cumin can go into the tempering if you use it.",
    slugs: ["basmati-rice", "cumin"],
  },
  {
    id: "morning",
    title: "A morning spoon",
    image: "/images/look/why-honey.jpg",
    alt: "Honey in a wooden bowl beside almonds and cashews",
    method: "A spoon of honey beside a few almonds. That is the whole note. Nothing here is a health claim.",
    slugs: ["honey", "almonds"],
  },
];

export function KitchenNotes({ products }) {
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  return (
    <section className="kitchen-notes" id="kitchen" aria-labelledby="kitchen-title">
      <div className="pantry-find-head">
        <div>
          <p className="eyebrow">From our pantry to your kitchen</p>
          <h2 id="kitchen-title">Food for an ordinary day.</h2>
        </div>
        <p>Three plain cooking notes, using products that are actually in the shop. They are not nutrition advice.</p>
      </div>
      <div className="kitchen-board">
        {notes.map((note, index) => {
          const used = note.slugs.map((slug) => bySlug.get(slug)).filter(Boolean);
          return (
            <Reveal key={note.id} as="article" className={`kitchen-note kitchen-note-${note.id}`} delay={index * 80}>
              <img src={note.image} alt={note.alt} />
              <div>
                <h3>{note.title}</h3>
                <p>{note.method}</p>
                {used.length ? (
                  <ul>
                    {used.map((product) => (
                      <li key={product.slug}>
                        <Link to={`/product/${product.slug}`}>
                          {product.name}
                          <span>{product.samplePack}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link className="text-link" to={used[0] ? `/product/${used[0].slug}` : "/shop"}>
                  View products
                </Link>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
