const IMAGE_BASE_URL = "https://dwnodl2aoy4t5.cloudfront.net/uploads/products";

const perfumeImages = {
  rose: `${IMAGE_BASE_URL}/rose-scene.webp`,
  amber: `${IMAGE_BASE_URL}/amber-wood.webp`,
  blue: `${IMAGE_BASE_URL}/noir-blue.webp`,
  ornateDuo: `${IMAGE_BASE_URL}/oud-gold-pair.webp`,
  collection: `${IMAGE_BASE_URL}/luxury-collection.webp`,
  silk: `${IMAGE_BASE_URL}/petal-pear-bloom.webp`,
  ornateGold: `${IMAGE_BASE_URL}/oud-flacon.webp`,
  santal: `${IMAGE_BASE_URL}/santal-lavender.webp`,
  blush: `${IMAGE_BASE_URL}/blush-crystal.webp`,
  morning: `${IMAGE_BASE_URL}/morning-garden.webp`,
  everyday: `${IMAGE_BASE_URL}/everyday-blush.webp`
};

export const demoProducts = [
  {
    _id: "rose-no-01", name: "Rose No. 01", brand: "Mahirash", category: "Floral", gender: "Women",
    price: 6500, originalPrice: 7800, rating: 4.9, reviewCount: 128, popularity: 1, isNewArrival: false,
    image: perfumeImages.rose, description: "A modern interpretation of a rose garden at first light, softened by warm skin musk.",
    notes: { top: "Pink pepper, bergamot", heart: "Damask rose, peony", base: "White musk, cedar" },
    sizes: [30, 50, 100], stock: 22
  },
  {
    _id: "velvet-oud", name: "Velvet Oud", brand: "Mahirash", category: "Oud", gender: "Unisex",
    price: 7500, originalPrice: null, rating: 4.8, reviewCount: 94, popularity: 2, isNewArrival: false,
    image: perfumeImages.ornateGold, description: "Smoky, softly resinous oud wrapped in amber and the quiet warmth of evening.",
    notes: { top: "Saffron, cardamom", heart: "Rose, incense", base: "Oud, amber, patchouli" },
    sizes: [30, 50, 100], stock: 17
  },
  {
    _id: "petal-pear", name: "Petal & Pear", brand: "Mahirash", category: "Floral", gender: "Women",
    price: 6500, originalPrice: 7200, rating: 4.7, reviewCount: 76, popularity: 3, isNewArrival: true,
    image: perfumeImages.silk, description: "Juicy pear and soft white petals for an effortlessly luminous everyday scent.",
    notes: { top: "Pear, mandarin", heart: "Jasmine, orange blossom", base: "Cashmere woods, musk" },
    sizes: [30, 50, 100], stock: 30
  },
  {
    _id: "santal-dusk", name: "Santal Dusk", brand: "Mahirash", category: "Woody", gender: "Unisex",
    price: 7000, originalPrice: null, rating: 4.8, reviewCount: 61, popularity: 4, isNewArrival: false,
    image: perfumeImages.santal, description: "Creamy sandalwood and a hint of vanilla linger close, like the last light of day.",
    notes: { top: "Bergamot, fig", heart: "Sandalwood, iris", base: "Vanilla, tonka" },
    sizes: [30, 50, 100], stock: 14
  },
  {
    _id: "blush-accord", name: "Blush Accord", brand: "Mahirash", category: "Floral", gender: "Women",
    price: 5900, originalPrice: 6900, rating: 4.6, reviewCount: 42, popularity: 5, isNewArrival: true,
    image: perfumeImages.blush, description: "A delicate floral veil of fresh petals, pink pepper, and soft white woods.",
    notes: { top: "Pink pepper, lychee", heart: "Rose, magnolia", base: "Soft woods, musk" },
    sizes: [30, 50, 100], stock: 25
  },
  {
    _id: "amber-veil", name: "Amber Veil", brand: "Mahirash", category: "Luxury", gender: "Unisex",
    price: 8200, originalPrice: null, rating: 4.9, reviewCount: 53, popularity: 6, isNewArrival: false,
    image: perfumeImages.amber, description: "Golden amber meets vanilla and smooth woods in a warm, radiant signature.",
    notes: { top: "Mandarin, saffron", heart: "Amber, labdanum", base: "Vanilla, sandalwood" },
    sizes: [30, 50, 100], stock: 12
  },
  {
    _id: "morning-dew", name: "Morning Dew", brand: "Mahirash", category: "Everyday", gender: "Unisex",
    price: 4800, originalPrice: 5600, rating: 4.5, reviewCount: 37, popularity: 7, isNewArrival: false,
    image: perfumeImages.morning, description: "Clean citrus and dewy green notes bring a little brightness to every day.",
    notes: { top: "Bergamot, green tea", heart: "Neroli, lily", base: "White musk, vetiver" },
    sizes: [30, 50, 100], stock: 40
  },
  {
    _id: "noir-musk", name: "Noir Musk", brand: "Mahirash", category: "Luxury", gender: "Men",
    price: 7800, originalPrice: null, rating: 4.7, reviewCount: 46, popularity: 8, isNewArrival: false,
    image: perfumeImages.blue, description: "A refined, close-wearing blend of black pepper, suede, and sensual musk.",
    notes: { top: "Black pepper, grapefruit", heart: "Suede, clary sage", base: "Musk, vetiver, amber" },
    sizes: [30, 50, 100], stock: 9
  }
];

export const collections = [
  { title: "Floral Collection", category: "Floral", description: "Petal-soft scents for every mood.", image: perfumeImages.rose },
  { title: "Luxury Collection", category: "Luxury", description: "Compositions that make an entrance.", image: perfumeImages.collection },
  { title: "Oud Collection", category: "Oud", description: "Deep, warm and beautifully layered.", image: perfumeImages.ornateDuo },
  { title: "Everyday Fragrances", category: "Everyday", description: "Your little ritual, bottled.", image: perfumeImages.everyday }
];

export const heroImage = perfumeImages.rose;
