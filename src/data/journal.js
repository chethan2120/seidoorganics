export const articles = [
  {
    slug: "grains-through-the-warm-months",
    title: "Keeping grains through the warm months",
    kicker: "The pantry",
    minutes: 4,
    image: "/images/flour-wheat.jpg",
    alt: "A close view of whole wheat berries",
    standfirst:
      "A practical note on storing flour and rice when the weather is hot. This is general kitchen knowledge, not a claim about how Seido packs its food.",
    body: [
      "Heat and humidity are what spoil a tin of flour or rice, more often than age alone. A clean, dry jar with a tight lid does more than a decorative sack left open on the counter.",
      "Whole wheat flour is best used while it still smells sweet and mild. If it smells oily, bitter or musty, it has turned, and no recipe will rescue it. Rice keeps longer when it stays cool and away from sunlight.",
      "Buy a pack you will actually finish. A smaller tin emptied and refilled is kinder to the food than a large sack that sits through the monsoon.",
      "This note is a sample article. Replace it, or extend it, when Seido Organics has its own storage guidance for the packs it sells.",
    ],
  },
  {
    slug: "a-weeknight-khichdi",
    title: "A weeknight khichdi, kept plain",
    kicker: "The kitchen",
    minutes: 5,
    image: "/images/turmeric-root.jpg",
    alt: "A turmeric root, cut slices, and a pile of ground turmeric",
    standfirst:
      "Rice, moong and turmeric, cooked until soft. A sample recipe for the journal, written so it can be edited.",
    body: [
      "Rinse a cup of rice and half a cup of moong until the water runs clearer. Soak them for twenty minutes if you have the time. If you do not, rinse well and carry on.",
      "Warm a spoon of ghee, if you use it, with a pinch of cumin. Add the grains, a half teaspoon of turmeric, salt, and about four cups of water. Simmer until the grains slump and the pot smells round and mild.",
      "Finish with black pepper. Eat it with jaggery on the side if the table wants something sweet, or with a spoon of honey stirred into warm water, not into the pot.",
      "Quantities here are a household sketch, not a tested Seido recipe card. Adjust them when the journal has a final version.",
    ],
  },
  {
    slug: "reading-a-food-label",
    title: "Reading a food label without the folklore",
    kicker: "The standard",
    minutes: 6,
    image: "/images/peppercorns.jpg",
    alt: "Whole black peppercorns in a stone bowl",
    standfirst:
      "What a shopper can actually check on a pack, and what should wait until a company has the paperwork.",
    body: [
      "A useful label names the food, the pack weight, the business that sells it, and how to reach them. Those are ordinary facts. They matter more than a row of decorative leaves.",
      "An organic claim in India sits with a system: a third-party mark such as India Organic under NPOP, or a participatory one such as PGS-India, alongside the food-safety licence the law requires. A colour palette is not a certification.",
      "If a number is missing, the honest sentence is that it has not been published yet. Seido Organics is holding its licence and certification fields open until the documents are in hand. This article should be updated when they are.",
    ],
  },
  {
    slug: "rice-for-the-everyday-pot",
    title: "Rice for the everyday pot",
    kicker: "Grains",
    minutes: 4,
    image: "/images/brown-rice.jpg",
    alt: "A close view of unpolished brown rice grains",
    standfirst:
      "How a household rinses, cooks and keeps rice for ordinary meals. No variety, origin or nutrition is claimed here.",
    body: [
      "Rinse the rice until the water runs clearer, then give it a short soak if the evening allows. The soak is a kitchen habit, not a rule that every grain requires.",
      "Use a pot you already trust. Cover the rice with water by about a finger, salt it if that is how your table eats, and cook until the grains are tender and separate enough for the meal in front of you.",
      "What is left belongs in a clean container, cooled, and finished the next day. A large sack open to the air is harder to keep than a tin you actually empty.",
      "This is a sample note. Replace the method when Seido Organics has cooking guidance tied to a real pack.",
    ],
  },
  {
    slug: "a-small-tin-of-dry-fruit",
    title: "A small tin of dry fruit",
    kicker: "Food traditions",
    minutes: 3,
    image: "/images/cashews.jpg",
    alt: "A pile of whole cashews",
    standfirst:
      "A short note on keeping a little dry fruit in the kitchen for ordinary days. It is not a health claim, and it does not describe a Seido farm.",
    body: [
      "Many Indian kitchens keep a small tin of almonds, cashews or raisins for a guest, a fast breakfast, or the end of a meal. The habit is older than any brand.",
      "A tin with a lid, away from a sunny window, keeps the nuts tasting like themselves for longer. If they smell of paint or the cupboard, they have turned.",
      "Buy a quantity the household will finish. Nothing in this note says a nut is a medicine, or that one origin is better than another.",
      "Edit this piece when the dry-fruit packs have confirmed grades and places of purchase.",
    ],
  },
  {
    slug: "honey-on-the-morning-table",
    title: "Honey on the morning table",
    kicker: "The jar",
    minutes: 3,
    image: "/images/jar-honey-2.jpg",
    alt: "A glass jar of honey beside an orange and blossoms",
    standfirst:
      "A short note on keeping a jar of honey for ordinary mornings. It is not a health claim, and it does not describe a hive.",
    body: [
      "Many kitchens keep honey for warm water, for a spoon beside breakfast, or for a guest who wants something sweet. The habit is simple, and it does not need a story about a particular farm.",
      "A jar with a clean lid, away from a hot window, keeps the honey as it was when you opened it. If it sets, that is the honey thickening, not a fault in the jar.",
      "Use the amount the table wants. Nothing in this note says honey is a medicine, or that one source is better than another.",
      "Edit this piece when Seido Organics has a confirmed honey pack and a note that belongs to that jar.",
    ],
  },
];

export function getArticle(slug) {
  return articles.find((a) => a.slug === slug) || null;
}
