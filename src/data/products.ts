export type Category = {
  slug: string;
  name: string;
  tagline: string;
  image: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  specs: { label: string; value: string }[];
  images: string[];
};

const u = (id: string, w = 1000) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

const BELT = "photo-1624222247344-550fb60583dc";
const WALLET = "photo-1627123424574-724758594e93";

export const formatBDT = (n: number) => `৳${n.toLocaleString("en-US")}`;

export const categories: Category[] = [
  {
    slug: "shoes",
    name: "Leather Shoes",
    tagline: "Hand-finished footwear",
    image: u("photo-1449505278894-297fdb3edbc1", 800),
  },
  {
    slug: "bags",
    name: "Women's Leather Bags",
    tagline: "Carry it beautifully",
    image: u("photo-1548036328-c9fa89d128fa", 800),
  },
  {
    slug: "belts",
    name: "Leather Belts",
    tagline: "The finishing touch",
    image: u(BELT, 800),
  },
  {
    slug: "wallets",
    name: "Leather Wallets",
    tagline: "Slim, structured, timeless",
    image: u("photo-1627123424574-724758594e93", 800),
  },
  {
    slug: "money-bags",
    name: "Money Bags",
    tagline: "Secure in style",
    image: u("photo-1553062407-98eeb64c6a62", 800),
  },
  {
    slug: "accessories",
    name: "Leather Accessories",
    tagline: "Small details, big craft",
    image: u("photo-1523170335258-f5ed11844a49", 800),
  },
];

export const heroBanners: string[] = [
  u("photo-1553062407-98eeb64c6a62", 1800),
  u("photo-1548036328-c9fa89d128fa", 1800),
  u("photo-1449505278894-297fdb3edbc1", 1800),
  u("photo-1590874103328-eac38a683ce7", 1800),
  u("photo-1584917865442-de89df76afd3", 1800),
];

const leatherSpecs = (extra: { label: string; value: string }[] = []) => [
  { label: "Material", value: "Full-grain vegetable-tanned leather" },
  { label: "Lining", value: "Soft cotton twill" },
  { label: "Hardware", value: "Brass, antique finish" },
  { label: "Care", value: "Wipe clean, condition monthly" },
  ...extra,
];

const TAN = { name: "Tan", hex: "#A9743F" };
const DARK = { name: "Dark Brown", hex: "#3B2314" };
const BLACK = { name: "Black", hex: "#1C1917" };
const COGNAC = { name: "Cognac", hex: "#7A4A21" };
const CREAM = { name: "Cream", hex: "#E8DDCB" };
const NAVY = { name: "Navy", hex: "#2E3A4A" };

export const products: Product[] = [
  // ---- Leather Shoes ----
  {
    id: "oxford-classic",
    name: "Classic Oxford Shoes",
    category: "shoes",
    price: 6850,
    oldPrice: 8200,
    rating: 4.9,
    reviews: 214,
    badge: "Best Seller",
    colors: [DARK, BLACK, TAN],
    sizes: ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45"],
    description:
      "A timeless cap-toe Oxford in full-grain leather, hand-burnished for a deep shine. Goodyear-welted so it can be resoled for years of wear.",
    specs: leatherSpecs([
      { label: "Sole", value: "Leather, Goodyear welt" },
      { label: "Origin", value: "Handcrafted in Bangladesh" },
    ]),
    images: [
      u("photo-1449505278894-297fdb3edbc1"),
      u("photo-1549298916-b41d501d3772"),
    ],
  },
  {
    id: "derby-heritage",
    name: "Heritage Derby Shoes",
    category: "shoes",
    price: 5950,
    rating: 4.8,
    reviews: 132,
    colors: [TAN, DARK],
    sizes: ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44"],
    description:
      "A versatile Derby with a softly rounded toe and cushioned insole. Dresses up with a suit, dresses down with denim.",
    specs: leatherSpecs([{ label: "Sole", value: "Rubber-leather blend" }]),
    images: [
      u("photo-1560343090-f0409e92791a"),
      u("photo-1549298916-b41d501d3772"),
    ],
  },
  {
    id: "loafers-milano",
    name: "Milano Leather Loafers",
    category: "shoes",
    price: 5450,
    oldPrice: 6400,
    rating: 4.7,
    reviews: 98,
    badge: "-15%",
    colors: [COGNAC, BLACK],
    sizes: ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44"],
    description:
      "Slip-on loafers in buttery calf leather with a flexible sole. The easy pair for warm days and long evenings.",
    specs: leatherSpecs([{ label: "Sole", value: "Flexible rubber" }]),
    images: [
      u("photo-1549298916-b41d501d3772"),
      u("photo-1560343090-f0409e92791a"),
    ],
  },
  {
    id: "boots-trail",
    name: "Trail Leather Boots",
    category: "shoes",
    price: 8950,
    rating: 4.9,
    reviews: 167,
    badge: "New",
    colors: [DARK, TAN],
    sizes: ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45"],
    description:
      "Rugged ankle boots in oiled full-grain leather with a grippy lug sole. Built for the road, broken in for comfort.",
    specs: leatherSpecs([
      { label: "Sole", value: "Lug rubber, oil-resistant" },
      { label: "Water resistance", value: "Water-repellent finish" },
    ]),
    images: [
      u("photo-1610398752800-146f269dfcc8"),
      u("photo-1449505278894-297fdb3edbc1", 900),
    ],
  },

  // ---- Women's Leather Bags ----
  {
    id: "tote-avenue",
    name: "Avenue Leather Tote",
    category: "bags",
    price: 7450,
    oldPrice: 8900,
    rating: 4.9,
    reviews: 286,
    badge: "Best Seller",
    colors: [TAN, BLACK, CREAM],
    sizes: ["One Size"],
    description:
      "A spacious structured tote that carries a laptop, a book and the day's essentials — with an interior zip pocket for the small things.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "38 × 28 × 12 cm" },
      { label: "Fits", value: 'Up to 14" laptop' },
    ]),
    images: [
      u("photo-1548036328-c9fa89d128fa"),
      u("photo-1584917865442-de89df76afd3"),
    ],
  },
  {
    id: "handbag-sienna",
    name: "Sienna Handbag",
    category: "bags",
    price: 6850,
    rating: 4.8,
    reviews: 174,
    colors: [COGNAC, DARK, CREAM],
    sizes: ["One Size"],
    description:
      "A soft-structured handbag with a magnetic top closure and an adjustable shoulder strap. Quietly elegant, every single day.",
    specs: leatherSpecs([{ label: "Dimensions", value: "30 × 24 × 11 cm" }]),
    images: [
      u("photo-1584917865442-de89df76afd3"),
      u("photo-1591561954557-26941169b49e"),
    ],
  },
  {
    id: "shoulder-luna",
    name: "Luna Shoulder Bag",
    category: "bags",
    price: 4950,
    rating: 4.7,
    reviews: 121,
    badge: "New",
    colors: [BLACK, TAN, NAVY],
    sizes: ["One Size"],
    description:
      "A compact shoulder bag in pebbled leather with a chain-and-leather strap. Day to dinner, without missing a beat.",
    specs: leatherSpecs([{ label: "Dimensions", value: "24 × 18 × 8 cm" }]),
    images: [
      u("photo-1591561954557-26941169b49e"),
      u("photo-1590874103328-eac38a683ce7"),
    ],
  },
  {
    id: "crossbody-rio",
    name: "Rio Crossbody Bag",
    category: "bags",
    price: 4250,
    oldPrice: 5100,
    rating: 4.8,
    reviews: 203,
    badge: "-17%",
    colors: [TAN, BLACK],
    sizes: ["One Size"],
    description:
      "A hands-free crossbody with two zip compartments and a card slot inside. Light, secure and made for moving.",
    specs: leatherSpecs([{ label: "Dimensions", value: "21 × 16 × 7 cm" }]),
    images: [
      u("photo-1590874103328-eac38a683ce7"),
      u("photo-1590739225287-bd31519780c3"),
    ],
  },

  // ---- Leather Belts ----
  {
    id: "belt-classic",
    name: "Classic Leather Belt",
    category: "belts",
    price: 2450,
    rating: 4.8,
    reviews: 189,
    badge: "Best Seller",
    colors: [DARK, BLACK, TAN],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A 35 mm full-grain belt with a solid brass buckle. The one belt that goes with everything you own.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Solid brass" },
    ]),
    images: [u(BELT), `${u(BELT, 900)}&crop=top`],
  },
  {
    id: "belt-braided",
    name: "Braided Leather Belt",
    category: "belts",
    price: 2950,
    rating: 4.7,
    reviews: 96,
    colors: [TAN, DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Hand-braided leather with a woven texture that flexes with you. Casual by nature, polished by craft.",
    specs: leatherSpecs([{ label: "Width", value: "32 mm" }]),
    images: [`${u(BELT, 900)}&crop=bottom`, u(BELT)],
  },
  {
    id: "belt-formal",
    name: "Formal Dress Belt",
    category: "belts",
    price: 2750,
    oldPrice: 3300,
    rating: 4.9,
    reviews: 142,
    badge: "-17%",
    colors: [BLACK, DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A slim 30 mm dress belt in polished calf leather with a minimal silver buckle. Made for the boardroom.",
    specs: leatherSpecs([
      { label: "Width", value: "30 mm" },
      { label: "Buckle", value: "Brushed steel" },
    ]),
    images: [`${u(BELT)}&crop=left`, u(BELT, 900)],
  },
  {
    id: "belt-reversible",
    name: "Reversible Leather Belt",
    category: "belts",
    price: 3250,
    rating: 4.6,
    reviews: 78,
    badge: "New",
    colors: [BLACK, TAN],
    sizes: ["M", "L", "XL"],
    description:
      "Two belts in one — dark brown on one side, black on the other. Flip the buckle, change the look.",
    specs: leatherSpecs([{ label: "Width", value: "35 mm" }]),
    images: [`${u(BELT, 900)}&crop=right`, `${u(BELT)}&crop=top`],
  },

  // ---- Leather Wallets ----
  {
    id: "wallet-bifold",
    name: "Bifold Leather Wallet",
    category: "wallets",
    price: 2950,
    oldPrice: 3600,
    rating: 4.9,
    reviews: 324,
    badge: "Best Seller",
    colors: [DARK, BLACK, TAN],
    sizes: ["One Size"],
    description:
      "The classic bifold — eight card slots, two currency compartments and a coin pocket, in leather that ages beautifully.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "11 × 9 cm (folded)" },
      { label: "Capacity", value: "8 cards + cash" },
    ]),
    images: [u(WALLET), `${u(WALLET, 900)}&crop=top`],
  },
  {
    id: "wallet-slim",
    name: "Slim Card Wallet",
    category: "wallets",
    price: 1950,
    rating: 4.8,
    reviews: 211,
    colors: [BLACK, COGNAC, NAVY],
    sizes: ["One Size"],
    description:
      "A feather-light card holder for the essentials — six cards and folded notes, nothing more, nothing in the way.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "10 × 7 cm" },
      { label: "Capacity", value: "6 cards + notes" },
    ]),
    images: [`${u(WALLET, 900)}&crop=left`, u(WALLET)],
  },
  {
    id: "wallet-long",
    name: "Long Zip Wallet",
    category: "wallets",
    price: 3450,
    rating: 4.7,
    reviews: 118,
    badge: "New",
    colors: [TAN, DARK],
    sizes: ["One Size"],
    description:
      "A long zip-around wallet with twelve card slots, a zip coin section and space for a phone. Everything, in one place.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "19 × 10 cm" },
      { label: "Capacity", value: "12 cards + cash + phone" },
    ]),
    images: [`${u(WALLET)}&crop=right`, `${u(WALLET, 900)}&crop=bottom`],
  },
  {
    id: "wallet-trifold",
    name: "Trifold Leather Wallet",
    category: "wallets",
    price: 2650,
    oldPrice: 3100,
    rating: 4.6,
    reviews: 87,
    badge: "-15%",
    colors: [DARK, BLACK],
    sizes: ["One Size"],
    description:
      "A compact trifold with an ID window and a snap coin pocket. Small in the pocket, generous inside.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "10 × 8.5 cm (folded)" },
      { label: "Capacity", value: "10 cards + cash" },
    ]),
    images: [u(WALLET, 900), `${u(WALLET)}&crop=entropy`],
  },

  // ---- Money Bags ----
  {
    id: "moneybag-voyager",
    name: "Voyager Money Bag",
    category: "money-bags",
    price: 5450,
    rating: 4.8,
    reviews: 143,
    badge: "Best Seller",
    colors: [TAN, DARK],
    sizes: ["One Size"],
    description:
      "A rugged money bag in waxed full-grain leather with a drawstring top and a secure inner zip. For cash, documents and the journey.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "28 × 22 cm" },
      { label: "Closure", value: "Drawstring + inner zip" },
    ]),
    images: [
      u("photo-1553062407-98eeb64c6a62"),
      u("photo-1547949003-9792a18a2601"),
    ],
  },
  {
    id: "moneybag-pouch",
    name: "Leather Coin Pouch",
    category: "money-bags",
    price: 1450,
    rating: 4.7,
    reviews: 196,
    colors: [COGNAC, BLACK, TAN],
    sizes: ["One Size"],
    description:
      "A small drawstring pouch for coins and folded notes. Fits in a jacket pocket or clips inside a larger bag.",
    specs: leatherSpecs([{ label: "Dimensions", value: "12 × 10 cm" }]),
    images: [
      u("photo-1547949003-9792a18a2601"),
      u("photo-1553062407-98eeb64c6a62", 900),
    ],
  },
  {
    id: "moneybag-doc",
    name: "Document Money Bag",
    category: "money-bags",
    price: 3950,
    oldPrice: 4700,
    rating: 4.8,
    reviews: 89,
    badge: "-16%",
    colors: [DARK, BLACK],
    sizes: ["One Size"],
    description:
      "A flat document bag with a lockable zip and padded interior. Carries cash, passports and papers safely.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "34 × 24 cm" },
      { label: "Closure", value: "Lockable zip" },
    ]),
    images: [
      u("photo-1559563458-527698bf5295"),
      u("photo-1547949003-9792a18a2601", 900),
    ],
  },
  {
    id: "moneybag-travel",
    name: "Travel Cash Organiser",
    category: "money-bags",
    price: 4750,
    rating: 4.9,
    reviews: 112,
    badge: "New",
    colors: [TAN, NAVY],
    sizes: ["One Size"],
    description:
      "A structured travel organiser with labelled cash sleeves, card slots and a passport pocket. Order, wherever you land.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "22 × 12 cm" },
      { label: "Capacity", value: "Cash + 8 cards + passport" },
    ]),
    images: [
      u("photo-1547949003-9792a18a2601", 900),
      u("photo-1559563458-527698bf5295", 900),
    ],
  },

  // ---- Leather Accessories ----
  {
    id: "acc-backpack",
    name: "Heritage Leather Backpack",
    category: "accessories",
    price: 12900,
    oldPrice: 14900,
    rating: 5.0,
    reviews: 258,
    badge: "Best Seller",
    colors: [DARK, TAN],
    sizes: ["One Size"],
    description:
      "Our flagship backpack — full-grain leather, padded laptop sleeve, brass hardware and a silhouette that only gets better with age.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "42 × 30 × 13 cm" },
      { label: "Fits", value: 'Up to 15" laptop' },
    ]),
    images: [
      u("photo-1553062407-98eeb64c6a62", 900),
      u("photo-1548036328-c9fa89d128fa", 900),
    ],
  },
  {
    id: "acc-watchstrap",
    name: "Leather Watch Strap",
    category: "accessories",
    price: 1850,
    rating: 4.8,
    reviews: 167,
    colors: [DARK, BLACK, TAN],
    sizes: ["20 mm", "22 mm"],
    description:
      "A hand-stitched watch strap in vegetable-tanned leather with quick-release spring bars. Fits most watches in minutes.",
    specs: leatherSpecs([
      { label: "Width", value: "20 / 22 mm" },
      { label: "Fitting", value: "Quick-release spring bars" },
    ]),
    images: [
      u("photo-1523170335258-f5ed11844a49"),
      u("photo-1590739225287-bd31519780c3", 900),
    ],
  },
  {
    id: "acc-cardholder",
    name: "Slim Leather Card Holder",
    category: "accessories",
    price: 1450,
    rating: 4.7,
    reviews: 154,
    badge: "New",
    colors: [TAN, BLACK, COGNAC],
    sizes: ["One Size"],
    description:
      "A feather-light card holder in full-grain leather for the essentials — six cards and folded notes, nothing more, nothing in the way.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "10 × 7 cm" },
      { label: "Capacity", value: "6 cards + notes" },
    ]),
    images: [u(WALLET), `${u(WALLET, 900)}&crop=left`],
  },
  {
    id: "acc-satchel",
    name: "Mini Leather Satchel",
    category: "accessories",
    price: 3250,
    oldPrice: 3900,
    rating: 4.9,
    reviews: 98,
    badge: "-17%",
    colors: [TAN, DARK],
    sizes: ["One Size"],
    description:
      "A compact satchel in pebbled full-grain leather with brass buckles and an adjustable strap. Small, structured and endlessly useful.",
    specs: leatherSpecs([
      { label: "Dimensions", value: "20 × 16 × 7 cm" },
      { label: "Strap", value: "Adjustable, detachable" },
    ]),
    images: [
      u("photo-1605733513597-a8f8341084e6"),
      u("photo-1606522754091-a3bbf9ad4cb3"),
    ],
  },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);

export const getCategory = (slug: string) =>
  categories.find((c) => c.slug === slug);

export const relatedProducts = (product: Product, count = 4) =>
  products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .concat(products.filter((p) => p.category !== product.category))
    .slice(0, count);

export const searchProducts = (query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter((p) => {
    const cat = getCategory(p.category)?.name.toLowerCase() ?? "";
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      cat.includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.badge?.toLowerCase().includes(q)
    );
  });
};
