/**
 * Sample catalogue.
 * Replace names, samplePrice, samplePack, summary and detail when the
 * client confirms real products. Keep sample: true until that happens.
 * Do not add certification marks here unless a document has been supplied.
 */
export const categories = [
  {
    slug: "wheat",
    name: "Wheat Flour & Atta",
    image: "/images/wheat-ears.jpg",
    text: "Flour for the daily roti, and the grain it is milled from.",
  },
  {
    slug: "rice",
    name: "Rice & Grains",
    image: "/images/rice-bowl.jpg",
    text: "Rice for the everyday pot.",
  },
  {
    slug: "spices",
    name: "Spices & Masalas",
    image: "/images/spices.jpg",
    text: "Seeds, bark and powder for the pan.",
  },
  {
    slug: "honey",
    name: "Honey & Natural Sweeteners",
    image: "/images/honeycomb-drip.jpg",
    text: "Honey and jaggery, kept straightforward.",
  },
  {
    slug: "dry-fruits",
    name: "Dry Fruits & Nuts",
    image: "/images/almond-bowl.jpg",
    text: "Almonds, cashews and raisins for the tin.",
  },
  {
    slug: "essentials",
    name: "More Organic Essentials",
    image: "/images/harvest.jpg",
    text: "The wider pantry, as the range grows.",
  },
];

export const products = [
  {
    slug: "whole-wheat-atta",
    name: "Whole Wheat Atta",
    category: "wheat",
    samplePrice: 86,
    samplePack: "1 kg",
    featured: true,
    image: "/images/flour-scoop.jpg",
    alt: "A metal scoop resting in whole wheat flour",
    summary: "Sample listing for everyday whole wheat flour.",
    detail:
      "Sample detail only. Use, milling and pack weight will be replaced when this flour is confirmed for sale. Nothing here is a specification.",
  },
  {
    slug: "whole-wheat-grain",
    name: "Whole Wheat Grain",
    category: "wheat",
    samplePrice: 74,
    samplePack: "1 kg",
    featured: false,
    image: "/images/flour-wheat.jpg",
    alt: "A close view of whole wheat berries",
    summary: "Sample listing for cleaned wheat grain.",
    detail:
      "Sample detail only. Variety and cleaning notes are not confirmed. Edit this text with the real grain.",
  },
  {
    slug: "basmati-rice",
    name: "Basmati Rice",
    category: "rice",
    samplePrice: 146,
    samplePack: "1 kg",
    featured: true,
    image: "/images/basmati.jpg",
    alt: "Long grain white rice in a bowl",
    summary: "Sample listing for long grain basmati.",
    detail:
      "Sample detail only. Age, grain length and region are not stated because they have not been confirmed.",
  },
  {
    slug: "brown-rice",
    name: "Brown Rice",
    category: "rice",
    samplePrice: 112,
    samplePack: "1 kg",
    featured: false,
    image: "/images/brown-rice.jpg",
    alt: "A close view of unpolished brown rice grains",
    summary: "Sample listing for whole grain brown rice.",
    detail:
      "Sample detail only. Replace this with the confirmed grain and pack before publishing a price.",
  },
  {
    slug: "turmeric",
    name: "Turmeric",
    category: "spices",
    samplePrice: 48,
    samplePack: "100 g",
    featured: true,
    image: "/images/turmeric-powder.jpg",
    alt: "Ground turmeric in a small bowl beside fresh turmeric roots",
    summary: "Sample listing for ground turmeric.",
    detail:
      "Sample detail only. Curcumin claims, origin and grind are not included until they are verified.",
  },
  {
    slug: "cumin",
    name: "Cumin Seed",
    category: "spices",
    samplePrice: 42,
    samplePack: "100 g",
    featured: true,
    image: "/images/cumin.jpg",
    alt: "A dense close view of dried cumin seeds",
    summary: "Sample listing for whole cumin.",
    detail: "Sample detail only. Origin and grade will be added with the real lot.",
  },
  {
    slug: "black-pepper",
    name: "Black Pepper",
    category: "spices",
    samplePrice: 96,
    samplePack: "100 g",
    featured: false,
    image: "/images/peppercorns.jpg",
    alt: "Whole black peppercorns in a stone bowl",
    summary: "Sample listing for whole peppercorns.",
    detail: "Sample detail only. No grade or estate is claimed.",
  },
  {
    slug: "cinnamon",
    name: "Cinnamon",
    category: "spices",
    samplePrice: 58,
    samplePack: "50 g",
    featured: false,
    image: "/images/cinnamon-sticks.jpg",
    alt: "Cinnamon sticks on a white surface",
    summary: "Sample listing for cinnamon sticks.",
    detail: "Sample detail only. Species and origin are not confirmed.",
  },
  {
    slug: "honey",
    name: "Natural Honey",
    category: "honey",
    samplePrice: 185,
    samplePack: "250 g",
    featured: true,
    image: "/images/jar-honey-2.jpg",
    alt: "A glass jar of honey beside an orange and blossoms",
    summary: "Sample listing for natural honey.",
    detail:
      "Sample detail only. Floral source, moisture and harvest place are not stated. Add them only from the producer’s record.",
  },
  {
    slug: "jaggery",
    name: "Jaggery",
    category: "honey",
    samplePrice: 72,
    samplePack: "500 g",
    featured: false,
    image: "/images/jaggery.jpg",
    alt: "Blocks of jaggery on a small white plate",
    summary: "Sample listing for solid jaggery.",
    detail: "Sample detail only. Cane or palm source is not confirmed.",
  },
  {
    slug: "almonds",
    name: "Almonds",
    category: "dry-fruits",
    samplePrice: 228,
    samplePack: "250 g",
    featured: true,
    image: "/images/almonds.jpg",
    alt: "A close pile of whole almonds",
    summary: "Sample listing for whole almonds.",
    detail: "Sample detail only. Origin and grade are not confirmed.",
  },
  {
    slug: "cashews",
    name: "Cashews",
    category: "dry-fruits",
    samplePrice: 264,
    samplePack: "250 g",
    featured: false,
    image: "/images/cashews.jpg",
    alt: "A close pile of whole cashews",
    summary: "Sample listing for whole cashews.",
    detail: "Sample detail only. Size grade and origin are not confirmed.",
  },
  {
    slug: "raisins",
    name: "Raisins",
    category: "dry-fruits",
    samplePrice: 118,
    samplePack: "250 g",
    featured: false,
    image: "/images/raisins.jpg",
    alt: "Mixed raisins heaped in a glass bowl",
    summary: "Sample listing for raisins.",
    detail: "Sample detail only. Variety and dryness are not confirmed.",
  },
  {
    slug: "moong",
    name: "Whole Moong",
    category: "essentials",
    samplePrice: 78,
    samplePack: "500 g",
    featured: false,
    image: "/images/moong.jpg",
    alt: "Green mung beans scattered on a pale surface",
    summary: "Sample listing for whole green moong.",
    detail: "Sample detail only. Split or whole, and the pack, will be confirmed with the lot.",
  },
];

export function getCategory(slug) {
  return categories.find((c) => c.slug === slug) || null;
}

export function getProduct(slug) {
  return products.find((p) => p.slug === slug) || null;
}

export function productsIn(slug) {
  return products.filter((p) => p.category === slug);
}

export function searchProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter((p) => {
    const cat = getCategory(p.category);
    const hay = [p.name, p.summary, p.samplePack, cat?.name || ""].join(" ").toLowerCase();
    return hay.includes(q);
  });
}
