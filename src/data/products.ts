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
  gender?: "men" | "women" | "unisex";
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  isNew?: boolean;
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
    name: "SHOES",
    tagline: "Hand-finished footwear",
    image: "/shoes/tan-captoe-oxford.jpg",
  },
  {
    slug: "wallets",
    name: "WALLETS",
    tagline: "Slim, structured, timeless",
    image: u("photo-1627123424574-724758594e93", 800),
  },
  {
    slug: "watch",
    name: "WATCH",
    tagline: "Time, beautifully kept",
    image: u("photo-1523170335258-f5ed11844a49", 800),
  },
  {
    slug: "belts",
    name: "BELTS",
    tagline: "The finishing touch",
    image: "/belts/belt-tan-classic.jpg",
  },
  {
    slug: "bags",
    name: "BAGS",
    tagline: "Carry it beautifully",
    image: u("photo-1548036328-c9fa89d128fa", 800),
  },
  {
    slug: "fresh-collection",
    name: "FRESH COLLECTION",
    tagline: "Just landed, just for you",
    image: "/shoes/bow-detail-loafers.jpg",
  },
];

export const heroBanners: string[] = [
  "/hero/banner-shoes.jpg",
  "/hero/banner-bags.jpg",
  "/hero/banner-wallets.jpg",
  "/hero/banner-watches.jpg",
  "/hero/banner-belts.jpg",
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
const BURGUNDY = { name: "Burgundy", hex: "#6E1423" };
const WHITE = { name: "White", hex: "#F5F2EC" };
const BEIGE = { name: "Beige", hex: "#D9C7A7" };

// Local photos the user sent — real Shop Strike shoe photography.
// Idempotent: callers pass the filename with or without ".jpg".
const SHOE = (name: string) => `/shoes/${name.replace(/\.jpg$/, "")}.jpg`;

// Local belt photos the user sent — real Shop Strike belt photography.
const BELT_IMG = (name: string) => `/belts/${name}`;

const shoeSpecs = (extra: { label: string; value: string }[] = []) => [
  { label: "Material", value: "Full-grain leather upper" },
  { label: "Lining", value: "Soft leather lining" },
  { label: "Insole", value: "Cushioned, breathable" },
  { label: "Care", value: "Wipe clean, condition monthly" },
  ...extra,
];

const EU = ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45"];
const EU_WOMEN = ["EU 36", "EU 37", "EU 38", "EU 39", "EU 40", "EU 41"];

export const products: Product[] = [
  // ---- Shoes (real photos from the user) ----
  {
    id: "oxford-classic",
    name: "Tan Cap-Toe Oxford",
    category: "shoes",
    gender: "men",
    price: 6850,
    oldPrice: 8200,
    rating: 4.9,
    reviews: 214,
    badge: "Best Seller",
    isNew: true,
    colors: [TAN, DARK, BLACK],
    sizes: EU,
    description:
      "A timeless tan cap-toe Oxford in full-grain leather, hand-burnished for a deep shine. Goodyear-welted so it can be resoled for years of wear.",
    specs: shoeSpecs([
      { label: "Sole", value: "Leather, Goodyear welt" },
      { label: "Origin", value: "Handcrafted in Bangladesh" },
    ]),
    images: [SHOE("tan-captoe-oxford.jpg"), SHOE("black-captoe-oxford.jpg")],
  },
  {
    id: "black-captoe-oxford",
    name: "Black Cap-Toe Oxford",
    category: "shoes",
    gender: "men",
    price: 7250,
    oldPrice: 8600,
    rating: 4.9,
    reviews: 186,
    badge: "Best Seller",
    isNew: true,
    colors: [BLACK, DARK],
    sizes: EU,
    description:
      "A polished black cap-toe Oxford in full-grain calf leather with a mirror shine. The boardroom essential, made to be resoled again and again.",
    specs: shoeSpecs([
      { label: "Sole", value: "Leather, Goodyear welt" },
      { label: "Origin", value: "Handcrafted in Bangladesh" },
    ]),
    images: [SHOE("black-captoe-oxford.jpg"), SHOE("tan-captoe-oxford.jpg")],
  },
  {
    id: "derby-heritage",
    name: "Tan Brogue Oxford",
    category: "shoes",
    gender: "men",
    price: 7450,
    rating: 4.8,
    reviews: 132,
    isNew: true,
    colors: [TAN, DARK],
    sizes: EU,
    description:
      "A rich tan brogue Oxford with hand-finished perforations and a burnished toe. Classic craft with a warm, lived-in character.",
    specs: shoeSpecs([{ label: "Sole", value: "Leather, stitched welt" }]),
    images: [SHOE("tan-brogue-oxford.jpg"), SHOE("tan-captoe-oxford.jpg")],
  },
  {
    id: "boots-trail",
    name: "Tan Leather Work Boots",
    category: "shoes",
    gender: "men",
    price: 8950,
    rating: 4.9,
    reviews: 167,
    badge: "New",
    isNew: true,
    colors: [TAN, DARK],
    sizes: ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45"],
    description:
      "Rugged tan work boots in oiled full-grain leather with a grippy lug sole and padded collar. Built for the road, broken in for comfort.",
    specs: shoeSpecs([
      { label: "Sole", value: "Lug rubber, oil-resistant" },
      { label: "Water resistance", value: "Water-repellent finish" },
    ]),
    images: [SHOE("tan-leather-boots.jpg")],
  },
  {
    id: "black-leather-sandals",
    name: "Black Leather Sandals",
    category: "shoes",
    gender: "unisex",
    price: 2950,
    rating: 4.6,
    reviews: 143,
    isNew: true,
    colors: [BLACK, TAN],
    sizes: EU_WOMEN,
    description:
      "Easy two-strap leather sandals with adjustable buckles and a contoured cork footbed. All-day comfort, from morning errands to evening walks.",
    specs: shoeSpecs([
      { label: "Sole", value: "Moulded cork footbed" },
      { label: "Closure", value: "Adjustable buckle straps" },
    ]),
    images: [SHOE("black-leather-sandals.jpg")],
  },
  {
    id: "two-tone-penny-loafers",
    name: "Two-Tone Penny Loafers",
    category: "shoes",
    gender: "women",
    price: 5950,
    rating: 4.8,
    reviews: 112,
    isNew: true,
    colors: [BLACK, WHITE],
    sizes: EU_WOMEN,
    description:
      "Bold black-and-white two-tone penny loafers in polished leather on a chunky sole. A statement pair that still goes with everything.",
    specs: shoeSpecs([{ label: "Sole", value: "Chunky rubber, lugged" }]),
    images: [SHOE("two-tone-penny-loafers.jpg")],
  },
  {
    id: "bow-detail-loafers",
    name: "Bow Detail Loafers",
    category: "shoes",
    gender: "women",
    price: 5650,
    oldPrice: 6700,
    rating: 4.7,
    reviews: 89,
    badge: "-16%",
    isNew: true,
    colors: [BLACK, BEIGE, BURGUNDY],
    sizes: EU_WOMEN,
    description:
      "Glossy patent loafers with a sweet bow and gold-tone detail, on a chunky comfort sole. Dressy, playful and made to be noticed.",
    specs: shoeSpecs([{ label: "Sole", value: "Chunky rubber, lugged" }]),
    images: [SHOE("bow-detail-loafers.jpg")],
  },
  {
    id: "loafers-milano",
    name: "Brown Horsebit Loafers",
    category: "shoes",
    gender: "men",
    price: 6450,
    oldPrice: 7600,
    rating: 4.7,
    reviews: 98,
    badge: "-15%",
    isNew: true,
    colors: [DARK, BLACK],
    sizes: EU,
    description:
      "Slip-on horsebit loafers in dark brown calf leather with a gold-tone bit and a chunky sole. Effortless polish, every single day.",
    specs: shoeSpecs([{ label: "Sole", value: "Chunky rubber, lugged" }]),
    images: [SHOE("brown-horsebit-loafers.jpg")],
  },
  {
    id: "white-pointed-flats",
    name: "White Pointed Flats",
    category: "shoes",
    gender: "women",
    price: 3450,
    rating: 4.8,
    reviews: 156,
    isNew: true,
    colors: [WHITE, CREAM],
    sizes: EU_WOMEN,
    description:
      "Crisp white pointed flats in smooth leather with a gold-tone buckle. Light, elegant and made for long days on your feet.",
    specs: shoeSpecs([{ label: "Sole", value: "Flexible rubber" }]),
    images: [SHOE("white-pointed-flats.jpg")],
  },
  {
    id: "burgundy-horsebit-loafers",
    name: "Burgundy Horsebit Loafers",
    category: "shoes",
    gender: "men",
    price: 6950,
    rating: 4.9,
    reviews: 121,
    badge: "New",
    isNew: true,
    colors: [BURGUNDY, BLACK],
    sizes: EU,
    description:
      "Deep burgundy patent horsebit loafers with a gold-tone bit and a chunky sole. Rich colour, serious shine, instant outfit upgrade.",
    specs: shoeSpecs([{ label: "Sole", value: "Chunky rubber, lugged" }]),
    images: [SHOE("burgundy-horsebit-loafers.jpg")],
  },

  // ---- Women's Leather Bags ----
  {
    id: "tote-avenue",
    name: "Avenue Leather Tote",
    category: "bags",
    gender: "women",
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
    gender: "women",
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
    gender: "women",
    price: 4950,
    rating: 4.7,
    reviews: 121,
    badge: "New",
    isNew: true,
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
    gender: "women",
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
    gender: "men",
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
    gender: "men",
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
    gender: "men",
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
    gender: "men",
    price: 3250,
    rating: 4.6,
    reviews: 78,
    badge: "New",
    isNew: true,
    colors: [BLACK, TAN],
    sizes: ["M", "L", "XL"],
    description:
      "Two belts in one — dark brown on one side, black on the other. Flip the buckle, change the look.",
    specs: leatherSpecs([{ label: "Width", value: "35 mm" }]),
    images: [`${u(BELT, 900)}&crop=right`, `${u(BELT)}&crop=top`],
  },

  // ---- Real Belts (user's photos) ----
  {
    id: "belt-tan-classic",
    name: "Tan Classic Buckle Belt",
    category: "belts",
    gender: "men",
    price: 2450,
    rating: 4.8,
    reviews: 96,
    badge: "New",
    isNew: true,
    colors: [TAN, DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A warm tan belt in full-grain leather with a brushed silver buckle and neat contrast stitching. The everyday classic, made to last.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Brushed steel" },
    ]),
    images: [BELT_IMG("belt-tan-classic.jpg")],
  },
  {
    id: "belt-gold-oval",
    name: "Tan Gold Oval Buckle Belt",
    category: "belts",
    gender: "women",
    price: 2950,
    rating: 4.8,
    reviews: 64,
    colors: [TAN],
    sizes: ["S", "M", "L"],
    description:
      "A slim tan belt with a polished gold oval buckle and tonal stitching. Soft, light and made to finish an outfit.",
    specs: leatherSpecs([
      { label: "Width", value: "25 mm" },
      { label: "Buckle", value: "Gold-tone oval" },
    ]),
    images: [BELT_IMG("belt-gold-oval.jpg")],
  },
  {
    id: "belt-dark-gold",
    name: "Dark Brown Gold Buckle Belt",
    category: "belts",
    gender: "men",
    price: 2750,
    rating: 4.9,
    reviews: 88,
    colors: [DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A deep dark-brown belt in smooth full-grain leather with a polished gold buckle. Dressy, rich and quietly confident.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Polished gold-tone" },
    ]),
    images: [BELT_IMG("belt-dark-gold.jpg")],
  },
  {
    id: "belt-check-plaque",
    name: "Check Plaque Leather Belt",
    category: "belts",
    gender: "men",
    price: 3450,
    rating: 4.7,
    reviews: 52,
    colors: [TAN, DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A tan belt with a classic check lining peeking at the tip and a gold plaque buckle. Heritage character, modern finish.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Gold-tone plaque" },
    ]),
    images: [BELT_IMG("belt-check-plaque.jpg")],
  },
  {
    id: "belt-polo-gold",
    name: "Gold Plaque Leather Belt",
    category: "belts",
    gender: "men",
    price: 3950,
    rating: 4.8,
    reviews: 73,
    colors: [DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A rich dark-brown belt with a large gold plaque buckle. A statement piece for days when the details do the talking.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Gold-tone plaque" },
    ]),
    images: [BELT_IMG("belt-polo-gold.jpg")],
  },
  {
    id: "belt-octagon-gold",
    name: "Octagon Buckle Leather Belt",
    category: "belts",
    gender: "men",
    price: 3250,
    rating: 4.8,
    reviews: 61,
    colors: [DARK, BLACK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A dark-brown belt with a bold gold octagon buckle and clean stitching. Sharp lines, serious craft.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Gold-tone octagon" },
    ]),
    images: [BELT_IMG("belt-octagon-gold.jpg")],
  },
  {
    id: "belt-black-saffiano",
    name: "Black Saffiano Leather Belt",
    category: "belts",
    gender: "men",
    price: 2950,
    rating: 4.9,
    reviews: 112,
    colors: [BLACK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A black belt in fine cross-grain saffiano leather with a silver buckle. Scratch-resistant, sharp and made for the boardroom.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Silver-tone" },
    ]),
    images: [BELT_IMG("belt-black-saffiano.jpg")],
  },
  {
    id: "belt-black-horseshoe",
    name: "Black Horseshoe Buckle Belt",
    category: "belts",
    gender: "men",
    price: 3450,
    rating: 4.7,
    reviews: 47,
    colors: [BLACK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A sleek black belt with a matte black horseshoe buckle. Understated, modern and made to disappear into the outfit — in a good way.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Matte black horseshoe" },
    ]),
    images: [BELT_IMG("belt-black-horseshoe.jpg")],
  },
  {
    id: "belt-vintage-brown",
    name: "Vintage Brown Leather Belt",
    category: "belts",
    gender: "men",
    price: 2650,
    rating: 4.8,
    reviews: 79,
    colors: [COGNAC, DARK],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A vintage-wash brown belt with a brushed silver buckle and a lived-in patina. Looks like it has stories — because it will.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Brushed steel" },
    ]),
    images: [BELT_IMG("belt-vintage-brown.jpg")],
  },
  {
    id: "belt-croc-burgundy",
    name: "Burgundy Croc Leather Belt",
    category: "belts",
    gender: "men",
    price: 4450,
    rating: 4.9,
    reviews: 58,
    badge: "New",
    isNew: true,
    colors: [BURGUNDY],
    sizes: ["S", "M", "L", "XL"],
    description:
      "A deep burgundy belt in croc-embossed leather with a gold octagon buckle. Our most luxurious belt — rich texture, serious shine.",
    specs: leatherSpecs([
      { label: "Width", value: "35 mm" },
      { label: "Buckle", value: "Gold-tone octagon" },
    ]),
    images: [BELT_IMG("belt-croc-burgundy.jpg")],
  },

  // ---- Leather Wallets ----
  {
    id: "wallet-bifold",
    name: "Bifold Leather Wallet",
    category: "wallets",
    gender: "unisex",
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
    gender: "unisex",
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
    gender: "unisex",
    price: 3450,
    rating: 4.7,
    reviews: 118,
    badge: "New",
    isNew: true,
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
    gender: "unisex",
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

  // ---- Watches (placeholder photos — swap when the user sends real ones) ----
  {
    id: "watch-classic",
    name: "Classic Leather Strap Watch",
    category: "watch",
    gender: "unisex",
    price: 8500,
    rating: 4.9,
    reviews: 132,
    badge: "Best Seller",
    colors: [TAN, BLACK, DARK],
    sizes: ["One Size"],
    description:
      "A timeless dress watch with a clean white dial and a hand-stitched full-grain leather strap. Quietly elegant, every single day.",
    specs: [
      { label: "Movement", value: "Japanese quartz" },
      { label: "Strap", value: "Full-grain leather, 20 mm" },
      { label: "Case", value: "40 mm stainless steel" },
      { label: "Water resistance", value: "5 ATM" },
    ],
    images: [
      u("photo-1523170335258-f5ed11844a49"),
      u("photo-1524592094714-0f0654e20314"),
    ],
  },
  {
    id: "watch-chrono",
    name: "Chronograph Leather Watch",
    category: "watch",
    gender: "unisex",
    price: 12500,
    oldPrice: 14900,
    rating: 4.8,
    reviews: 98,
    badge: "-16%",
    colors: [BLACK, DARK],
    sizes: ["One Size"],
    description:
      "A sporty chronograph with three sub-dials and a rugged oiled-leather strap. Built for the road, finished for the evening.",
    specs: [
      { label: "Movement", value: "Japanese quartz chronograph" },
      { label: "Strap", value: "Oiled full-grain leather, 22 mm" },
      { label: "Case", value: "43 mm stainless steel" },
      { label: "Water resistance", value: "10 ATM" },
    ],
    images: [
      u("photo-1547996160-81dfa63595aa"),
      u("photo-1523170335258-f5ed11844a49", 900),
    ],
  },
  {
    id: "watch-minimal",
    name: "Minimal Dial Watch",
    category: "watch",
    gender: "unisex",
    price: 6500,
    rating: 4.7,
    reviews: 87,
    badge: "New",
    isNew: true,
    colors: [TAN, BLACK, NAVY],
    sizes: ["One Size"],
    description:
      "A minimal dial with slim hands and a slim vegetable-tanned strap. Less, but better — the everyday watch that goes with everything.",
    specs: [
      { label: "Movement", value: "Japanese quartz" },
      { label: "Strap", value: "Vegetable-tanned leather, 20 mm" },
      { label: "Case", value: "38 mm stainless steel" },
      { label: "Water resistance", value: "5 ATM" },
    ],
    images: [
      u("photo-1524592094714-0f0654e20314"),
      u("photo-1434056886845-dac89ffe9b56", 900),
    ],
  },
  {
    id: "watch-vintage",
    name: "Vintage Leather Watch",
    category: "watch",
    gender: "unisex",
    price: 18500,
    rating: 4.9,
    reviews: 76,
    colors: [DARK, TAN],
    sizes: ["One Size"],
    description:
      "A vintage-inspired watch with a domed crystal, aged dial and a hand-burnished leather strap. Old soul, modern movement.",
    specs: [
      { label: "Movement", value: "Automatic, 21 jewels" },
      { label: "Strap", value: "Hand-burnished leather, 20 mm" },
      { label: "Case", value: "40 mm stainless steel" },
      { label: "Water resistance", value: "5 ATM" },
    ],
    images: [
      u("photo-1434056886845-dac89ffe9b56"),
      u("photo-1547996160-81dfa63595aa", 900),
    ],
  },

  // ---- More Bags & Wallets (ex Money Bags) ----
  {
    id: "moneybag-voyager",
    name: "Voyager Money Bag",
    category: "bags",
    gender: "unisex",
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
    category: "wallets",
    gender: "unisex",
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
    category: "bags",
    gender: "unisex",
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
    category: "wallets",
    gender: "unisex",
    price: 4750,
    rating: 4.9,
    reviews: 112,
    badge: "New",
    isNew: true,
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

  // ---- More Bags, Watch & Wallets (ex Accessories) ----
  {
    id: "acc-backpack",
    name: "Heritage Leather Backpack",
    category: "bags",
    gender: "unisex",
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
    category: "watch",
    gender: "unisex",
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
    category: "wallets",
    gender: "unisex",
    price: 1450,
    rating: 4.7,
    reviews: 154,
    badge: "New",
    isNew: true,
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
    category: "bags",
    gender: "women",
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
