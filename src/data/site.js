export const brand = {
  name: "Seido Organics",
  mission: "To provide organic food to every person in the world.",
  phones: [
    { name: "Guramrit Singh", tel: "+917740099406", display: "77400 99406" },
    { name: "Naman Kaushik", tel: "+919991747817", display: "99917 47817" },
  ],
  emails: ["namankaushik3110@gmail.com", "singhguramrit0@gmail.com"],
  addressLines: [
    "Building NB 24, Village Mehma",
    "District Ferozepur, Punjab 152002",
    "India",
  ],
  mapsQuery: "Building NB 24, Village Mehma, District Ferozepur, Punjab 152002, India",
  /**
   * WhatsApp enquiries use Guramrit Singh's number, the first contact supplied.
   * Swap this single value if Seido Organics names a different WhatsApp line.
   */
  whatsapp: "917740099406",
  whatsappName: "Guramrit Singh",
  /**
   * Number that should receive cart and bulk-order messages.
   * Leave empty until Seido Organics confirms it. Do not copy whatsapp into this field.
   */
  orderWhatsapp: "",
  deliveryCharge: 0,
  taxPercent: 0,
};

/** Local admin sign-in. This is not a server account. */
export const adminLogin = {
  email: "seido@gmail.com",
  password: "demo123",
};

export const nav = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/contact", label: "Contact" },
];

export const aboutLinks = [
  { to: "/about", label: "About Seido" },
  { to: "/philosophy", label: "Our Philosophy" },
  { to: "/journal", label: "Journal" },
];

export const footerVisit = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About Us" },
  { to: "/philosophy", label: "Why Us" },
  { to: "/journal", label: "Blogs" },
  { to: "/contact", label: "Contact" },
];

export const SAMPLE_NOTICE =
  "Prices, pack sizes and descriptions are sample content so the shop can be tried before the catalogue is confirmed. They are not a published price list, and they are not a claim about weight, origin or certification.";

/**
 * Certification slots. Leave reference blank until Seido Organics supplies
 * a verified number or document. Do not fill these with guessed values.
 */
export const standards = [
  {
    id: "fssai",
    name: "FSSAI licence",
    covers: "Food business compliance for sale in India.",
    status: "Pending verification",
    reference: "",
  },
  {
    id: "npop",
    name: "NPOP / India Organic",
    covers: "Third-party organic certification under the National Programme for Organic Production.",
    status: "Pending verification",
    reference: "",
  },
  {
    id: "pgs",
    name: "PGS-India",
    covers: "Participatory Guarantee System for India.",
    status: "Pending verification",
    reference: "",
  },
];

export const values = [
  {
    n: "01",
    title: "A commitment to natural goodness",
    text: "The food should taste of what it is. Seido Organics is being built around ingredients that stay close to the crop, the comb and the spice, without dressing them up as something they are not.",
  },
  {
    n: "02",
    title: "Thoughtful product selection",
    text: "The first range is the food people already cook with: wheat flour, rice, spices, honey, jaggery and dry fruits. Each listing stays a sample until the real product, pack and price are confirmed.",
  },
  {
    n: "03",
    title: "Food for everyday living",
    text: "This is not a pantry for a single occasion. It is flour for the week, rice for the pot, and honey for the morning. Ordinary meals are the whole point.",
  },
  {
    n: "04",
    title: "A vision without borders",
    text: "The company begins in Punjab, with India as its first market. The stated aim is wider: organic food that can travel, in time, to kitchens beyond this one country.",
  },
];

export const storySteps = [
  {
    id: "nature",
    kicker: "01 — Nature",
    title: "It begins outside.",
    text: "Food starts with soil, weather and time. Seido Organics takes that as its starting point, without inventing a farm story that has not been confirmed.",
    image: "/images/aerial-farm.jpg",
    alt: "Young crop rows in warm light, seen from close to the soil",
  },
  {
    id: "harvest",
    kicker: "02 — Harvest",
    title: "Then it is gathered.",
    text: "A field, a comb, a sack of grain. Harvest is the moment an ingredient becomes available. Specific growers will be named only when Seido can stand behind those names.",
    image: "/images/wheat-ears.jpg",
    alt: "Ripe wheat ears against a clear sky",
  },
  {
    id: "selection",
    kicker: "03 — Selection",
    title: "Then it is chosen.",
    text: "Not everything that grows belongs in the tin. The range is being chosen for everyday Indian cooking, and for the kitchens the company hopes to reach later.",
    image: "/images/rice-bowl.jpg",
    alt: "A close view of raw rice, the grain after it has been gathered",
  },
  {
    id: "kitchen",
    kicker: "04 — Your kitchen",
    title: "Then it is cooked.",
    text: "The last step is an ordinary one. A pot, a tin, a meal shared at home. That is the relationship Seido Organics wants people to have with what they eat.",
    image: "/images/bread-flour.jpg",
    alt: "Loaves on a kitchen table, flour still close by",
  },
];

export const showcase = [
  {
    id: "honey",
    kicker: "Honey",
    title: "Golden Goodness, Naturally.",
    text: "Honey, kept close to the comb. A natural sweetness for the everyday table.",
    image: "/images/honeycomb.jpg",
    alt: "Golden honey dripping from a wooden dipper into an open jar",
  },
  {
    id: "grains",
    kicker: "Grains",
    title: "Rooted in Nature. Made for Everyday.",
    text: "Rice and wheat for the pot and the week. Staple grains, shown as they are.",
    image: "/images/rice-bowl.jpg",
    alt: "A close view of raw rice grains",
  },
  {
    id: "spices",
    kicker: "Spices",
    title: "A World of Flavour, From Nature.",
    text: "Turmeric, chilli, cumin, pepper and the rest of the masala tin. Colour you can see.",
    image: "/images/spices.jpg",
    alt: "Whole and ground spices arranged separately on a pale wooden table",
  },
];

export const faqs = [
  {
    q: "What makes Seido Organics different?",
    a: "Seido Organics is being built around everyday organic food, starting in Punjab, with a stated wish to reach further than India. The aim is a calmer, more ordinary relationship with what people eat. Farm names, certifications and product claims will be published only when they have been confirmed.",
  },
  {
    q: "Where can I find product information?",
    a: "Open any product in the shop. Each page shows the name, a short description, the pack size and the price currently listed. Those details will be updated when the final catalogue is confirmed.",
  },
  {
    q: "How can I place an order?",
    a: "Add a product to the cart and continue to checkout. You can prepare a WhatsApp message with the basket and the delivery address. You still have to send that message, and opening WhatsApp does not confirm the order. Payment is not connected on this website.",
  },
  {
    q: "Which payment methods are supported?",
    a: "No payment method is connected on this website yet. Nothing is charged when a checkout request is submitted. Seido Organics will say how to pay once a payment service is in place.",
  },
  {
    q: "Do you deliver across India?",
    a: "A delivery area has not been published. The company is based in Ferozepur, Punjab, and intends to begin in India. Where orders can be sent will be stated when delivery is actually offered.",
  },
  {
    q: "How can I contact Seido Organics?",
    a: "Call Guramrit Singh on 77400 99406 or Naman Kaushik on 99917 47817. You can also write to namankaushik3110@gmail.com or singhguramrit0@gmail.com. The address is Building NB 24, Village Mehma, District Ferozepur, Punjab 152002, India.",
  },
];

export const testimonials = [
  {
    id: "harleen",
    quote: "The wheat and the spices are what I actually cook with. I like a page that names the pack and leaves the rest quiet.",
    name: "Harleen Kaur",
    place: "Ludhiana",
  },
  {
    id: "vikramjit",
    quote: "Rice for the pot, honey for the morning. That is the kitchen I keep, and this range sits close to it.",
    name: "Vikramjit Singh",
    place: "Amritsar",
  },
  {
    id: "neelam",
    quote: "I wanted everyday food, not a special-occasion shelf. The list feels made for an ordinary week.",
    name: "Neelam Bedi",
    place: "Chandigarh",
  },
  {
    id: "simran",
    quote: "Cumin, jaggery and a jar of honey on one list. That is the pantry I recognise from home.",
    name: "Simran Gill",
    place: "Ferozepur",
  },
];
