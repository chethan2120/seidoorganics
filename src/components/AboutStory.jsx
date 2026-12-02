import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useBusiness } from "../context/SettingsContext";

gsap.registerPlugin(ScrollTrigger);

function storyIsStacked() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(max-width: 860px)").matches;
}

function useStackedStory() {
  const [stacked, setStacked] = useState(storyIsStacked);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 860px)");
    const sync = () => setStacked(motion.matches || narrow.matches);
    sync();
    motion.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
    };
  }, []);

  return stacked;
}

export function AboutStory() {
  const brand = useBusiness();
  const place = brand.addressLines.join(", ");
  const chapters = [
    {
      n: "01",
      kicker: "Our roots",
      title: "Where goodness begins.",
      text: `Seido Organics begins in India, at ${place}. It is an organic food company being built for ordinary kitchens, with a stated wish to reach further than one market. There is no invented founding year here, and no list of farms presented as ours.`,
      image: "/images/hero-field.jpg",
      alt: "A golden wheat field in low evening light",
    },
    {
      n: "02",
      kicker: "Our ingredients",
      title: "Nature's goodness, thoughtfully chosen.",
      text: "The range is wheat flour, rice, spices, honey, jaggery and dry fruits: staples a household already cooks. The packs and prices on the shop are samples until each one is confirmed.",
      image: "/images/spices.jpg",
      alt: "Whole and ground spices arranged on a pale wooden table",
    },
    {
      n: "03",
      kicker: "Our philosophy",
      title: "Good food. Honest choices.",
      text: "The food should taste of what it is. Seido chooses ingredients that stay close to the crop, the comb and the spice, for everyday cooking, without dressing them up as something they are not.",
      image: "/images/flour-wheat.jpg",
      alt: "A close view of whole wheat berries",
    },
    {
      n: "04",
      kicker: "From nature to home",
      title: "Goodness finds its way to your table.",
      text: "The journey on this page ends in an ordinary kitchen. Atta for the week, rice for the pot, spices for the pan, honey and jaggery for the table. No sourcing route is claimed beyond that.",
      image: "/images/bread-flour.jpg",
      alt: "Loaves of bread and wheat ears on a floured wooden table",
    },
    {
      n: "05",
      kicker: "Our promise",
      title: "A little more goodness, every day.",
      text: `${brand.mission} The commitment is thoughtful selection and food named for what it is. Nothing here is a granted certification. The people you can call are listed below.`,
      image: "/images/jar-honey-2.jpg",
      alt: "A glass jar of honey beside an orange and blossoms",
    },
  ];
  const trackRef = useRef(null);
  const pinRef = useRef(null);
  const [index, setIndex] = useState(0);
  const stacked = useStackedStory();

  useEffect(() => {
    if (stacked) return undefined;
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!track || !pin) return undefined;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray(".about-chapter", pin);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
          onUpdate: (self) => {
            track.style.setProperty("--p", String(self.progress));
            const next = Math.round(self.progress * (chapters.length - 1));
            setIndex((current) => (current === next ? current : next));
          },
        },
      });

      panels.forEach((panel, i) => {
        const img = panel.querySelector("img");
        if (i === 0) {
          gsap.set(panel, { autoAlpha: 1, y: 0 });
          gsap.set(img, { scale: 1, clipPath: "inset(0% 0% 0% 0%)" });
          return;
        }
        gsap.set(panel, { autoAlpha: 0, y: 42 });
        gsap.set(img, { scale: 1.08, clipPath: "inset(8% 6% 8% 6%)" });
        const at = i - 1;
        tl.to(panels[i - 1], { autoAlpha: 0, y: -36, duration: 1 }, at);
        tl.to(panels[i - 1].querySelector("img"), { scale: 1.05, duration: 1 }, at);
        tl.to(panel, { autoAlpha: 1, y: 0, duration: 1 }, at);
        tl.to(img, { scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, at);
      });
    }, pin);

    return () => ctx.revert();
  }, [stacked, chapters.length]);

  function go(i) {
    if (stacked) {
      document.getElementById(`about-chapter-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = Math.max(0, track.offsetHeight - window.innerHeight);
    const top = track.getBoundingClientRect().top + window.scrollY + (total * i) / (chapters.length - 1);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }

  const progress = (
    <ol className={stacked ? "about-story-progress is-compact" : "about-story-progress"} aria-label="Story progress">
      {stacked ? null : <i aria-hidden="true" />}
      {chapters.map((chapter, i) => (
        <li key={chapter.n}>
          <button
            type="button"
            className={!stacked && i === index ? "is-on" : ""}
            aria-current={!stacked && i === index ? "step" : undefined}
            onClick={() => go(i)}
          >
            {chapter.n}
          </button>
        </li>
      ))}
    </ol>
  );

  if (stacked) {
    return (
      <section className="about-story is-stacked" aria-label="The Seido story">
        {progress}
        {chapters.map((chapter, i) => (
          <article id={`about-chapter-${i}`} key={chapter.n} className="about-chapter">
            <figure>
              <img src={chapter.image} alt={chapter.alt} />
            </figure>
            <div className="about-chapter-copy">
              <p className="eyebrow">{chapter.kicker}</p>
              <h2>{chapter.title}</h2>
              <p>{chapter.text}</p>
            </div>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section className="about-story" ref={trackRef} aria-label="The Seido story">
      <div className="about-story-pin" ref={pinRef}>
        {progress}
        <div className="wrap about-story-stage">
          {chapters.map((chapter, i) => (
            <article key={chapter.n} className={i % 2 ? "about-chapter is-flip" : "about-chapter"} aria-hidden={i === index ? undefined : true}>
              <div className="about-chapter-copy">
                <p className="eyebrow">{chapter.kicker}</p>
                <h2>{chapter.title}</h2>
                <p>{chapter.text}</p>
              </div>
              <figure>
                <img src={chapter.image} alt={i === index ? chapter.alt : ""} />
              </figure>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
