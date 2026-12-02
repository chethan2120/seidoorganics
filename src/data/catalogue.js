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
    image: "/images/look/cat-wheat.jpg",
    text: "Flour for the daily roti, and the grain it is milled from.",
  },
  {
    slug: "rice",
    name: "Rice & Grains",
    image: "/images/look/cat-rice.jpg",
    text: "Rice for the everyday pot.",
  },
  {
    slug: "spices",
    name: "Spices & Masalas",
    image: "/images/look/cat-spices.jpg",
    text: "Seeds, bark and powder for the pan.",
  },
  {
    slug: "honey",
    name: "Honey & Natural Sweeteners",
    image: "/images/look/cat-honey.jpg",
    text: "Honey and jaggery, kept straightforward.",
  },
  {
    slug: "dry-fruits",
    name: "Dry Fruits & Nuts",
    image: "/images/look/cat-nuts.jpg",
    text: "Almonds, cashews and raisins for the tin.",
  },
  {
    slug: "essentials",
    name: "More Organic Essentials",
    image: "/images/look/cat-moong.jpg",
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
    image: "/images/look/p-atta.jpg",
    alt: "A metal scoop resting in whole wheat flour",
    summary: "Everyday wheat flour for the daily roti.",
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
    image: "/images/look/p-wheat.jpg",
    alt: "A close view of whole wheat berries",
    summary: "Whole wheat berries for the home mill.",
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
    image: "/images/look/p-basmati.jpg",
    alt: "Long grain white rice in a bowl",
    summary: "Long grain rice for the everyday pot.",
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
    image: "/images/look/p-brown.jpg",
    alt: "A close view of unpolished brown rice grains",
    summary: "Whole grain rice for a quieter bowl.",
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
    image: "/images/look/p-turmeric.jpg",
    alt: "Ground turmeric in a small bowl beside fresh turmeric roots",
    summary: "Ground turmeric for the masala tin.",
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
    image: "/images/look/p-cumin.jpg",
    alt: "A dense close view of dried cumin seeds",
    summary: "Whole cumin for tempering.",
    detail: "Sample detail only. Origin and grade will be added with the real lot.",
  },
  {
    slug: "black-pepper",
    name: "Black Pepper",
    category: "spices",
    samplePrice: 96,
    samplePack: "100 g",
    featured: false,
    image: "/images/look/p-pepper.jpg",
    alt: "Whole black peppercorns in a stone bowl",
    summary: "Whole peppercorns for the mill.",
    detail: "Sample detail only. No grade or estate is claimed.",
  },
  {
    slug: "cinnamon",
    name: "Cinnamon",
    category: "spices",
    samplePrice: 58,
    samplePack: "50 g",
    featured: false,
    image: "/images/look/p-cinnamon.jpg",
    alt: "Cinnamon sticks on a white surface",
    summary: "Cinnamon sticks for the spice drawer.",
    detail: "Sample detail only. Species and origin are not confirmed.",
  },
  {
    slug: "honey",
    name: "Natural Honey",
    category: "honey",
    samplePrice: 185,
    samplePack: "250 g",
    featured: true,
    image: "/images/look/p-honey.jpg",
    alt: "A glass jar of honey beside an orange and blossoms",
    summary: "Honey for the morning table.",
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
    image: "/images/look/p-jaggery.jpg",
    alt: "Blocks of jaggery on a small white plate",
    summary: "Solid jaggery for the sweet tin.",
    detail: "Sample detail only. Cane or palm source is not confirmed.",
  },
  {
    slug: "almonds",
    name: "Almonds",
    category: "dry-fruits",
    samplePrice: 228,
    samplePack: "250 g",
    featured: true,
    image: "/images/look/p-almonds.jpg",
    alt: "A close pile of whole almonds",
    summary: "Whole almonds for the pantry tin.",
    detail: "Sample detail only. Origin and grade are not confirmed.",
  },
  {
    slug: "cashews",
    name: "Cashews",
    category: "dry-fruits",
    samplePrice: 264,
    samplePack: "250 g",
    featured: false,
    image: "/images/look/p-cashews.jpg",
    alt: "A close pile of whole cashews",
    summary: "Whole cashews for the snack tin.",
    detail: "Sample detail only. Size grade and origin are not confirmed.",
  },
  {
    slug: "raisins",
    name: "Raisins",
    category: "dry-fruits",
    samplePrice: 118,
    samplePack: "250 g",
    featured: false,
    image: "/images/look/p-raisins.jpg",
    alt: "Mixed raisins heaped in a glass bowl",
    summary: "Raisins for the dry-fruit jar.",
    detail: "Sample detail only. Variety and dryness are not confirmed.",
  },
  {
    slug: "moong",
    name: "Whole Moong",
    category: "essentials",
    samplePrice: 78,
    samplePack: "500 g",
    featured: false,
    image: "/images/look/p-moong.jpg",
    alt: "Green mung beans scattered on a pale surface",
    summary: "Whole green moong for the dal pot.",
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
