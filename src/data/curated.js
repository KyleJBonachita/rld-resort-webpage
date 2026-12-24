// Hand-picked Island Guide entries. Edit freely: these appear first, with an "RLD pick" badge when pick: true.
// cats: first category sets the marker icon; extra categories make it show up in those filters too.
// time: optional "best time / season" note (also lists the place under "Time & season").
// lat/lng: null for things that are not one place (shown in the list, without a pin).
// fee: optional entrance fee note (checked December 2026, see src/data/guide.js for sources).

export const RLD = { id: 'rld', name: 'RLD Resort', lat: 9.2035145, lng: 123.5091479, town: 'Polangyuta, Siquijor' };

export const GROUPS = [
  { id: 'explore', label: 'Explore' },
  { id: 'eat', label: 'Eat & drink' },
  { id: 'essentials', label: 'Essentials' },
];

export const CATEGORIES = [
  { id: 'spots', group: 'explore', label: 'Tourist spots', one: 'Tourist spot', icon: 'landmark', color: '#a94a29' },
  { id: 'beaches', group: 'explore', label: 'Beaches & reefs', one: 'Beach & reef', icon: 'umbrella', color: '#1d86c4' },
  { id: 'views', group: 'explore', label: 'Best views', one: 'Viewpoint', icon: 'mountain', color: '#23774a' },
  { id: 'seasonal', group: 'explore', label: 'Time & season', one: 'Time & season', icon: 'calendar-heart', color: '#c77d0a' },
  { id: 'food', group: 'eat', label: 'Restaurants & bars', one: 'Restaurant', icon: 'utensils-crossed', color: '#7d3218' },
  { id: 'coffee', group: 'eat', label: 'Coffee', one: 'Café', icon: 'coffee', color: '#6b4423' },
  { id: 'desserts', group: 'eat', label: 'Desserts & bakeries', one: 'Sweets & bakery', icon: 'ice-cream-cone', color: '#c2456b' },
  { id: 'local', group: 'eat', label: 'Local specials', one: 'Local special', icon: 'cooking-pot', color: '#9a6a12' },
  { id: 'markets', group: 'essentials', label: 'Markets', one: 'Market', icon: 'store', color: '#0a3d5e' },
  { id: 'pharmacy', group: 'essentials', label: 'Pharmacies', one: 'Pharmacy', icon: 'pill', color: '#0a3d5e' },
  { id: 'atm', group: 'essentials', label: 'ATMs & banks', one: 'ATM & bank', icon: 'banknote', color: '#0a3d5e' },
  { id: 'ports', group: 'essentials', label: 'Ports & tricycles', one: 'Port', icon: 'ship', color: '#0a3d5e' },
  { id: 'fastfood', group: 'essentials', label: 'Fast food', one: 'Fast food', icon: 'hamburger', color: '#0a3d5e' },
  { id: 'stores', group: 'essentials', label: 'Stores', one: 'Store', icon: 'shopping-bag', color: '#0a3d5e' },
  { id: 'health', group: 'essentials', label: 'Hospitals & clinics', one: 'Hospital & clinic', icon: 'hospital', color: '#b42318' },
  { id: 'gas', group: 'essentials', label: 'Gas stations', one: 'Gas station', icon: 'fuel', color: '#0a3d5e' },
  { id: 'police', group: 'essentials', label: 'Police', one: 'Police', icon: 'siren', color: '#1f3a93' },
  { id: 'post', group: 'essentials', label: 'Post office', one: 'Post office', icon: 'mail', color: '#0a3d5e' },
  { id: 'laundry', group: 'essentials', label: 'Laundry', one: 'Laundry', icon: 'washing-machine', color: '#0a3d5e' },
];

export const CURATED = [
  {
    id: 'siquijor-church', name: 'Siquijor Church & Welcome sign', cats: ['spots'], lat: 9.2151, lng: 123.51395, town: 'Siquijor', pick: true, fee: 'Free',
    desc: 'The coral-stone St. Francis of Assisi Church, a parish since 1783, with the Welcome to Siquijor sign right in front. A short walk from the port.',
  },
  {
    id: 'balete', name: 'Old Enchanted Balete Tree', cats: ['spots'], lat: 9.12094, lng: 123.57549, town: 'Lazi', pick: true, fee: 'About ₱20',
    desc: 'A giant balete tree said to be around 400 years old, with a spring-fed pool at its roots where little fish nibble your feet.',
  },
  {
    id: 'cambugahay', name: 'Cambugahay Falls', cats: ['spots', 'seasonal'], lat: 9.14008, lng: 123.62674, town: 'Lazi', pick: true, time: 'Early morning', fee: '₱50 + parking',
    desc: 'Tiered turquoise pools with rope swings, down a long flight of steps. Arrive early for a quieter swim.',
  },
  {
    id: 'lazi-church', name: 'Lazi Church & Convent', cats: ['spots'], lat: 9.12788, lng: 123.63381, town: 'Lazi', pick: true, fee: 'Church free · museum ₱20–30',
    desc: 'San Isidro Labrador Church and its huge convent across the road, built of coral stone and hardwood in the late 1800s.',
  },
  {
    id: 'bandilaan', name: 'Mt. Bandilaan Nature Park', cats: ['spots', 'views'], lat: 9.19046, lng: 123.58415, town: 'Siquijor', pick: true, fee: 'Free',
    desc: "The island's highest point: shady forest trails, a view tower, and the Stations of the Cross. Usually cooler than the coast.",
  },
  {
    id: 'cantabon', name: 'Cantabon Cave', cats: ['spots'], lat: 9.18774, lng: 123.56399, town: 'Siquijor', fee: '₱20 + guide',
    desc: 'A guided trek past stalactites and through an underground stream. Guides and helmets are arranged locally before you enter.',
  },
  {
    id: 'capilay', name: 'Capilay Spring Park', cats: ['spots'], lat: 9.15899, lng: 123.49344, town: 'San Juan', pick: true, fee: 'Free',
    desc: 'A spring-fed public pool right in San Juan town, with shade and a playground. Free to enter and good with kids.',
  },
  {
    id: 'lugnason', name: 'Lugnason Falls', cats: ['spots'], lat: 9.14805, lng: 123.53414, town: 'San Juan', fee: '₱20',
    desc: 'A smaller waterfall with a deep, cool pool. A quieter alternative to Cambugahay.',
  },
  {
    id: 'boulevard', name: 'Siquijor Boulevard', cats: ['spots', 'views', 'seasonal'], lat: 9.21518, lng: 123.51031, town: 'Siquijor', time: 'Sunset', fee: 'Free',
    desc: 'Seafront promenade near the port with the I Love Siquijor sign and turquoise water behind it. Lovely at sunset, and close to RLD.',
  },
  {
    id: 'guiwanon', name: 'Guiwanon Spring Park', cats: ['spots'], lat: 9.23209, lng: 123.56526, town: 'Siquijor', near: true, fee: 'About ₱10',
    desc: 'A short boardwalk through mangroves where a freshwater spring meets the sea. Entry about ₱10; far better at high tide.',
  },
  {
    id: 'butterfly', name: 'Island Butterfly Garden', cats: ['spots'], lat: 9.19181, lng: 123.60259, town: 'Larena', near: true,
    desc: 'A small garden sanctuary where you can see butterflies up close.',
  },
  {
    id: 'seashell', name: 'Island Seashell Museum', cats: ['spots'], lat: 9.29834, lng: 123.61186, town: 'Larena',
    desc: 'A colorful collection of shells from local waters, with a souvenir shop.',
  },
  {
    id: 'salagdoong-forest', name: 'Salagdoong Forest', cats: ['spots'], lat: 9.21793, lng: 123.67441, town: 'Maria',
    desc: 'A shady molave forest along the road down to Salagdoong Beach.',
  },
  {
    id: 'paliton', name: 'Paliton Beach', cats: ['beaches', 'views', 'seasonal'], lat: 9.17836, lng: 123.46129, town: 'San Juan', pick: true, time: 'Golden hour', fee: '₱20 + parking',
    desc: "Powdery white sand, leaning coconut palms, and some of the island's best sunsets.",
  },
  {
    id: 'salagdoong', name: 'Salagdoong Beach', cats: ['beaches', 'views'], lat: 9.21264, lng: 123.6812, town: 'Maria', pick: true, fee: '₱50 + parking',
    desc: 'Clear water with cliff-jumping platforms and a sandy cove.',
  },
  {
    id: 'tubod', name: 'Tubod Marine Sanctuary', cats: ['beaches'], lat: 9.14181, lng: 123.5094, town: 'San Juan', pick: true, fee: '₱100 to snorkel',
    desc: 'Snorkel straight from the shore over a protected reef.',
  },
  {
    id: 'kagusua', name: 'Kagusua Beach', cats: ['beaches'], lat: 9.12637, lng: 123.68801, town: 'Maria',
    desc: 'A string of small white-sand coves below the cliffs, reached by a staircase.',
  },
  {
    id: 'solangon', name: 'Solangon Beach', cats: ['beaches'], lat: 9.17104, lng: 123.47718, town: 'San Juan',
    desc: 'A long stretch of the San Juan coast lined with cafés and small resorts.',
  },
  {
    id: 'maite', name: 'Maite Marine Reserve', cats: ['beaches'], lat: 9.15403, lng: 123.49552, town: 'San Juan',
    desc: 'Protected reef off San Juan, good for snorkeling.',
  },
  {
    id: 'sandugan', name: 'Sandugan Marine Sanctuary', cats: ['beaches'], lat: 9.29844, lng: 123.60037, town: 'Larena',
    desc: 'Protected reef on the Larena coast, popular for snorkeling and diving.',
  },
  {
    id: 'pitogo', name: 'Pitogo Cliff Nature Park', cats: ['views'], lat: 9.1346, lng: 123.52386, town: 'San Juan', near: true, fee: '₱30 + parking',
    desc: 'Cliffside park with wide sea views. Small entrance fee.',
  },
  {
    id: 'south-sunset', name: 'Sunset viewpoint, Lazi coast', cats: ['views', 'seasonal'], lat: 9.11569, lng: 123.57694, town: 'Lazi', near: true, time: 'Sunset',
    desc: 'A viewpoint local mappers flag as one of the best for sunsets over the south coast.',
  },
  {
    id: 'healing-festival', name: 'Lenten Festival of Healing', cats: ['seasonal', 'spots'], lat: 9.19036, lng: 123.58452, town: 'Siquijor', pick: true, time: 'Holy Week',
    desc: 'Each Holy Week, traditional healers gather around Mt. Bandilaan to prepare herbal remedies and share folk healing traditions.',
  },
  {
    id: 'fireflies', name: 'Firefly watching', cats: ['seasonal'], lat: null, lng: null, town: 'All around the island', pick: true, time: 'After dark',
    desc: "Siquijor's old name, Isla del Fuego, comes from its fireflies. Look for them in big trees and mangroves on dark, clear nights.",
  },
];
