/* ==========================================================
   Nailed It: store data (edit prices, names, contacts here)
   ========================================================== */

// Placeholder contacts: replace with real ones before launch.
const BRAND = {
  name: 'Nailed It',
  tagline: 'Ten tiny works of art.',
  whatsapp: '15550123456',              // digits only, with country code
  whatsappDisplay: '+1 (555) 012-3456',
  email: 'hello@naileditstore.com',
  instagram: 'https://instagram.com/nailedit',
  instagramHandle: '@nailedit',
  tiktok: 'https://tiktok.com/@nailedit',
  currency: '$',
  // Where "On the website" bookings are sent. Paste a form endpoint here
  // (e.g. from Formspree, Getform or your own server). Empty = not sent anywhere yet.
  formEndpoint: '',
};

const SHIPPING = [
  { id: 'standard', label: 'Standard delivery', note: '5–7 business days', price: 5, freeOver: 50 },
  { id: 'express', label: 'Express delivery', note: '2–3 business days', price: 12 },
];

// --- Pricing used by the customizer ---
const PRICING = {
  base: 24,            // 10 plain nails, one colour
  extraColor: 1,       // each colour after the first
  french: 4,           // any French tips in the set
  ombre: 6,            // any ombré in the set
  art: 5,              // hand-painted brush art
  premiumFinish: 6,    // chrome / cat-eye / glitter / pearl (each type used)
  charm: 1,            // each charm
  length: { short: 0, medium: 0, long: 4, xl: 6 },
};

/* Customizer presets: compact nail designs used by "Customize this set".
   b = base colour, o = ombré colour, f = French tip colour, fin = finish,
   c = charms [[type, u, v, size]] (u,v = 0..1 position on the nail) */
const SETS = [
  {
    id: 'amethyst-reverie', name: 'Amethyst Reverie', img: 'assets/sets/set-01.webp', price: 38,
    shape: 'almond', length: 'medium', collection: 'Royal', tag: 'Bestseller',
    desc: 'Smoky plum ombré melting into sheer nude, traced with hand-drawn gold marble veins and tiny gold stars.',
    preset: { shape: 'almond', length: 'medium', all: { b: '#F3DCD0', o: '#5B1F4F', fin: 'gloss' },
      accents: { 1: { c: [['gold', .4, .25, .14]] }, 3: { c: [['gold', .6, .3, .14]] }, 6: { c: [['gold', .45, .25, .14]] } } },
  },
  {
    id: 'midnight-tide', name: 'Midnight Tide', img: 'assets/sets/set-02.webp', price: 36,
    shape: 'almond', length: 'medium', collection: 'Night Sky', tag: '',
    desc: 'Deep navy fading to bare nude, finished with fine silver wave lines that catch the light.',
    preset: { shape: 'almond', length: 'medium', all: { b: '#F3DCD0', o: '#14213D', fin: 'gloss' },
      accents: { 2: { c: [['crystal', .55, .3, .15]] }, 7: { c: [['crystal', .45, .35, .15]] } } },
  },
  {
    id: 'violet-stardust', name: 'Violet Stardust', img: 'assets/sets/set-03.webp', price: 42,
    shape: 'almond', length: 'long', collection: 'Night Sky', tag: 'New',
    desc: 'Violet ombré dusted with silver starlight, crystals and a dreamy lilac butterfly accent.',
    preset: { shape: 'almond', length: 'long', all: { b: '#F3DCD0', o: '#5B1F4F', fin: 'glitter' },
      accents: { 2: { b: '#5B1F4F', o: null, c: [['butterfly', .5, .5, .5]] }, 7: { b: '#5B1F4F', o: null, c: [['butterfly', .5, .5, .5]] },
        0: { c: [['crystal', .5, .25, .15], ['crystal', .4, .45, .12]] }, 9: { c: [['crystal', .5, .25, .15]] } } },
  },
  {
    id: 'sapphire-bloom', name: 'Sapphire Bloom', img: 'assets/sets/set-04.webp', price: 44,
    shape: 'almond', length: 'long', collection: 'Garden', tag: '',
    desc: 'Sheer nude canvases painted with inky sapphire watercolour flowers and delicate gold lines.',
    preset: { shape: 'almond', length: 'long', all: { b: '#EBD3C8', o: '#1F3F8A', fin: 'gloss', c: [['flower', .5, .3, .36, '#2A4C9A']] },
      accents: { 3: { b: '#14213D', o: null, c: [['flower', .5, .4, .4, '#6F8FD0']] } } },
  },
  {
    id: 'rose-gilded', name: 'Rosé Gilded', img: 'assets/sets/set-05.webp', price: 46,
    shape: 'almond', length: 'long', collection: 'Garden', tag: 'Bestseller',
    desc: 'Mauve cat-eye shimmer, milky nude and gold-outlined roses. Romantic, warm and quietly luxurious.',
    preset: { shape: 'almond', length: 'long', all: { b: '#D9A89A', fin: 'gloss' },
      accents: { 0: { b: '#9A5662', fin: 'cateye' }, 2: { b: '#9A5662', fin: 'cateye' }, 5: { b: '#9A5662', fin: 'cateye' }, 9: { b: '#9A5662', fin: 'cateye' },
        1: { c: [['heart', .5, .45, .3]] }, 6: { f: '#9A5662' }, 8: { c: [['heart', .5, .45, .3]] } } },
  },
  {
    id: 'blue-velvet-garden', name: 'Blue Velvet Garden', img: 'assets/sets/set-06.webp', price: 52,
    shape: 'oval', length: 'medium', collection: 'Garden', tag: 'Statement',
    desc: 'Velvet navy cat-eye with sculpted 3D flowers, butterfly wings, chrome edges and silver glitter.',
    preset: { shape: 'oval', length: 'medium', all: { b: '#1F2D4D', fin: 'cateye' },
      accents: { 1: { b: '#C9C6C8', fin: 'gloss', c: [['flower', .5, .45, .55, '#8FA3C4']] }, 6: { b: '#C9C6C8', fin: 'gloss', c: [['flower', .5, .45, .55, '#8FA3C4']] },
        3: { b: '#C0C4CC', fin: 'glitter' }, 8: { b: '#C0C4CC', fin: 'glitter' }, 2: { c: [['butterfly', .5, .5, .55]] } } },
  },
  {
    id: 'pearl-moonlight', name: 'Pearl Moonlight', img: 'assets/sets/set-07.webp', price: 58,
    shape: 'stiletto', length: 'xl', collection: 'Royal', tag: 'Luxe',
    desc: 'Sculpted chrome frames over nude and smoky pearl, finished with pearls, a crescent moon and crystal stars.',
    preset: { shape: 'stiletto', length: 'xl', all: { b: '#EBD3C8', fin: 'pearl', c: [['pearl', .5, .55, .16]] },
      accents: { 4: { b: '#B9B4B8', c: [['moon', .5, .35, .32], ['crystal', .5, .7, .12]] }, 3: { b: '#B9B4B8', c: [['crystal', .5, .4, .15]] },
        7: { c: [['heart', .5, .55, .26]] }, 1: { c: [['crystal', .5, .35, .15]] } } },
  },
  {
    id: 'celestial-gold', name: 'Celestial Gold', img: 'assets/sets/set-08.webp', price: 54,
    shape: 'oval', length: 'medium', collection: 'Night Sky', tag: '',
    desc: 'Milky white with sculpted gold suns and moons, deep blue cat-eye glitter and champagne gold glitter.',
    preset: { shape: 'oval', length: 'medium', all: { b: '#F4EFE9', fin: 'gloss' },
      accents: { 1: { b: '#2A3F66', fin: 'cateye' }, 3: { b: '#2A3F66', fin: 'cateye' }, 6: { b: '#2A3F66', fin: 'cateye' }, 8: { b: '#2A3F66', fin: 'cateye' },
        0: { c: [['moon', .45, .4, .34], ['gold', .6, .7, .14]] }, 2: { c: [['gold', .5, .4, .14]] }, 7: { c: [['moon', .5, .4, .34]] }, 4: { b: '#E6C9A0', fin: 'glitter' }, 9: { b: '#E6C9A0', fin: 'glitter' } } },
  },
  {
    id: 'emerald-empress', name: 'Emerald Empress', img: 'assets/sets/set-09.webp', price: 48,
    shape: 'almond', length: 'medium', collection: 'Royal', tag: '',
    desc: 'Rich emerald cat-eye with liquid gold foil cuffs and champagne glitter, made for evenings that matter.',
    preset: { shape: 'almond', length: 'medium', all: { b: '#0F6B4F', fin: 'cateye' },
      accents: { 3: { b: '#E6C9A0', fin: 'glitter' }, 6: { b: '#E6C9A0', fin: 'glitter' }, 0: { c: [['gold', .5, .75, .14]] }, 9: { c: [['gold', .5, .75, .14]] } } },
  },
];

const COLLECTIONS = ['Royal', 'Night Sky', 'Garden'];
const COLLECTION_INFO = {
  'Royal': { blurb: 'Jewel tones, gold foil and pearls.', img: 'assets/sets/set-07.webp' },
  'Night Sky': { blurb: 'Midnight ombré, silver lines and moons.', img: 'assets/sets/set-03.webp' },
  'Garden': { blurb: 'Painted petals, roses and wings.', img: 'assets/sets/set-05.webp' },
};

// --- Customizer polish shelf ---
const COLORS = [
  { group: 'Nudes', items: [['Bare Silk', '#F3DCD0'], ['Ballet', '#EBC3B6'], ['Latte', '#D3A588'], ['Mocha', '#A87458'], ['Cocoa', '#6B4232']] },
  { group: 'Strawberry', items: [['Blush', '#F6B8C4'], ['Strawberry Milk', '#F7A1AE'], ['Peony', '#E7739A'], ['Strawberry', '#E4475B'], ['Coral', '#F0745E']] },
  { group: 'Crimson', items: [['Cherry', '#C8102E'], ['Crimson', '#8E0F2B'], ['Merlot', '#5E0A1D'], ['Mauve', '#9A5662'], ['Plum', '#5B1F4F']] },
  { group: 'Greens', items: [['Pistachio', '#D7E5C0'], ['Matcha', '#B9CFA1'], ['Sage', '#9DB39A'], ['Leaf', '#2F5D3A'], ['Emerald', '#0F6B4F']] },
  { group: 'Cool', items: [['Sky', '#A9CBEA'], ['Lilac', '#C9B2E6'], ['Amethyst', '#8E5BB5'], ['Sapphire', '#1F3F8A'], ['Midnight', '#14213D']] },
  { group: 'Classics & metals', items: [['Milk', '#F7F3EE'], ['Onyx', '#1B1A1D'], ['Champagne', '#E6C9A0'], ['Gold', '#C9A27A'], ['Silver', '#C0C4CC']] },
];

const FINISHES = [
  { id: 'gloss', label: 'Gloss', premium: false },
  { id: 'matte', label: 'Matte', premium: false },
  { id: 'chrome', label: 'Chrome', premium: true },
  { id: 'cateye', label: 'Cat-eye', premium: true },
  { id: 'glitter', label: 'Glitter', premium: true },
  { id: 'pearl', label: 'Pearl', premium: true },
];

const CHARMS = [
  { id: 'pearl', label: 'Pearls', size: .18 },
  { id: 'crystal', label: 'Crystals', size: .16 },
  { id: 'ruby', label: 'Rubies', size: .18 },
  { id: 'gold', label: 'Gold beads', size: .13 },
  { id: 'heart', label: 'Hearts', size: .3 },
  { id: 'strawberry', label: 'Strawberries', size: .38 },
  { id: 'cherry', label: 'Cherries', size: .38 },
  { id: 'leaf', label: 'Leaves', size: .36 },
  { id: 'bow', label: 'Bows', size: .4 },
  { id: 'flower', label: 'Flowers', size: .4 },
  { id: 'butterfly', label: 'Butterflies', size: .44 },
  { id: 'moon', label: 'Moons', size: .32 },
]

const SHAPES = [
  { id: 'almond', label: 'Almond' }, { id: 'oval', label: 'Oval' }, { id: 'round', label: 'Round' },
  { id: 'square', label: 'Square' }, { id: 'coffin', label: 'Coffin' }, { id: 'stiletto', label: 'Stiletto' },
];
const LENGTHS = [
  { id: 'short', label: 'Short' }, { id: 'medium', label: 'Medium' }, { id: 'long', label: 'Long' }, { id: 'xl', label: 'Extra long' },
];

// Sample reviews: replace with real customer reviews before launch.
const REVIEWS = [
  { name: 'Sofia R.', text: 'I got three compliments before lunch. They feel like a salon set and lasted two full weeks.', set: 'Rosé Gilded' },
  { name: 'Hana M.', text: 'Designing my own set was so much fun. What arrived looked exactly like my design, only shinier.', set: 'Custom set' },
  { name: 'Leila K.', text: 'The packaging alone felt like a gift. The sizing kit made getting the right fit so easy.', set: 'Pearl Moonlight' },
];

const money = (n) => BRAND.currency + (Math.round(n * 100) / 100).toFixed(Number.isInteger(n) ? 0 : 2);
