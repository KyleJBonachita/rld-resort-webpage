// Island Guide content. Edit freely.
// Fees, fares and ratings were checked in December 2026 against the sources in SOURCES. Fees are set by each town,
// barangay or landowner and change with the season, so the page presents them as reported prices, not fixed rates.
// Coordinates come from OpenStreetMap. Road distances come from src/data/routes.json (npm run routes).

export const CHECKED = 'December 2026';

export const SOURCES = {
  koobo: { name: 'Koobo: Siquijor Travel Guide (Dec 2026)', url: 'https://www.koobo.ph/siquijor/travel/guides/siquijor-travel-guide' },
  suroy: { name: 'Suroy.ph: Siquijor Travel Guide 2026', url: 'https://suroy.ph/siquijor-travel-guide/' },
  bestof: { name: 'Siquijor BestOf: 60 things to do (Nov 2026)', url: 'https://www.siquijorbestof.com/blog-1/i/98354064/things-to-do-in-siquijor' },
  inquirer: { name: 'Inquirer: Siquijor Tourism Ecological Fee', url: 'https://newsinfo.inquirer.net/2176045/siquijor-introduces-tourism-ecological-fee-to-support-sustainable-travel' },
  sunlight: { name: 'Sunlight Air: Cebu to Siquijor flights', url: 'https://www.sunlightair.ph/media-center/how-to-get-from-cebu-to-siquijor' },
  montenegro: { name: 'Montenegro Lines: Dumaguete to Siquijor fares', url: 'https://montenegrolines.com.ph/search_fares.php?dest=32&orig=29' },
  supercat: { name: 'SuperCat: Cambugahay Falls fees and tips', url: 'https://supercat.ph/blog/everything-you-need-to-know-about-cambugahay-falls-in-siquijor/' },
  ratings: { name: 'Google ratings as listed on Wanderlog and BestPHIslands (Dec 2026)', url: 'https://bestphislands.com/siquijor/activities-tours/cambugahay-falls' },
  osm: { name: 'OpenStreetMap: places and roads', url: 'https://www.openstreetmap.org/copyright' },
};

/* ---------- Around RLD: tabs of nearby places ---------- */
// items: hand-picked places. nearest: [category, how many] pulled from the island map data, closest to RLD first.
export const AROUND = [
  {
    id: 'essentials', label: 'Essentials', icon: 'life-buoy',
    blurb: 'Banks, pharmacies, the hospital, police and the other must-knows, closest first. Most are in Siquijor town, a short tricycle ride away.',
    nearest: [['atm', 3], ['pharmacy', 2], ['health', 2], ['police', 2], ['markets', 1], ['stores', 2], ['gas', 1], ['post', 1], ['laundry', 1]],
  },
  {
    id: 'food', label: 'Food & drink', icon: 'utensils-crossed',
    blurb: 'Where to eat near the resort, from Siquijor town’s eateries and bakeries to the San Juan strip.',
    items: [
      { name: 'The Big Belly Burger and Breakfast', lat: 9.21581, lng: 123.51407, note: 'Burgers near the port. Some listings show it as closed, so check first.' },
      { name: 'Dalahikan Grill Masters', lat: 9.16443, lng: 123.4864, note: 'Grill on the San Juan road' },
      { name: 'JJ’s Café', lat: 9.16828, lng: 123.48201, note: 'At JJ’s Backpackers, Solangon. Beach nights Fri–Sun from 9 PM.' },
    ],
    nearest: [['food', 5], ['coffee', 2], ['desserts', 2]],
  },
  {
    id: 'beaches', label: 'Beaches', icon: 'umbrella',
    blurb: 'The closest stretches of sand and reef, from the port beach in town to the west-coast sunset beaches.',
    items: [
      { name: 'Siquijor Port beach', lat: 9.21443, lng: 123.50618, note: 'The strip beside the port and boulevard' },
      { name: 'Candanay Sur Beach', lat: 9.22556, lng: 123.52503, note: 'Quiet local coves east of town' },
      { name: 'Solangon Beach', lat: 9.17104, lng: 123.47718, note: 'Cafés and small resorts, San Juan' },
      { name: 'Maite Beach', lat: 9.15403, lng: 123.49552, note: 'Marine reserve, good snorkeling' },
      { name: 'Pontod Beach', lat: 9.17584, lng: 123.46443, note: 'Next to Paliton, sunset side' },
      { name: 'Paliton Beach', lat: 9.17836, lng: 123.46129, note: 'The classic sunset beach · ₱20' },
      { name: 'Tubod Marine Sanctuary', lat: 9.14181, lng: 123.5094, note: 'Snorkel from shore · ₱100' },
    ],
  },
  {
    id: 'sights', label: 'Sights & nature', icon: 'landmark',
    blurb: 'Churches, springs, falls and viewpoints within a short ride of the resort.',
    items: [
      { name: 'Siquijor Church & Welcome sign', lat: 9.2151, lng: 123.51395, note: 'Siquijor town · free' },
      { name: 'Siquijor Boulevard', lat: 9.21518, lng: 123.51031, note: 'Seafront by the port, best at sunset' },
      { name: 'Capilay Spring Park', lat: 9.15899, lng: 123.49344, note: 'Spring-fed pool in San Juan town · free' },
      { name: 'Cantabon Cave', lat: 9.18774, lng: 123.56399, note: 'Guided cave walk' },
      { name: 'Lugnason Falls', lat: 9.14805, lng: 123.53414, note: 'Waterfall with a deep pool · ₱20–30' },
      { name: 'Guiwanon Spring Park', lat: 9.23209, lng: 123.56526, note: 'Mangrove boardwalk, best at high tide' },
      { name: 'Mt. Bandilaan Nature Park', lat: 9.19046, lng: 123.58415, note: 'Highest point, viewing tower · free' },
      { name: 'Larena Park', lat: 9.24829, lng: 123.59131, note: 'Larena town center' },
    ],
  },
  {
    id: 'arrive', label: 'Getting here', icon: 'plane',
    blurb: 'Ports and the closest airports. Most visitors arrive by ferry at Siquijor Port, minutes from the resort.',
    items: [
      { name: 'Siquijor Port', lat: 9.21891, lng: 123.512044, note: 'Ferries from Dumaguete and Bohol' },
      { name: 'Siquijor Airport (IQR)', lat: 9.20929, lng: 123.46788, note: 'Sunlight Air flights from Cebu' },
      { name: 'Larena Port', lat: 9.251288, lng: 123.590423, note: 'Slower boats and car ferries' },
      { name: 'Dumaguete–Sibulan Airport (DGT)', lat: 9.33395, lng: 123.3016, note: 'Across the strait: tricycle to the pier, then the ferry', far: true },
      { name: 'Bohol–Panglao International Airport', lat: 9.5737, lng: 123.77097, note: 'Across the sea: ferry from Tagbilaran, about 2 hours', far: true },
    ],
  },
];

/* ---------- Top spots ---------- */
// photo: file name in public/images/guide (480 and 800 wide) with its credit.
// rating: Google rating and review count as listed in December 2026.
// map: the id in curated.js, for "On the map", directions and road distance.
const commons = (file, author, license, licenseUrl) => ({ page: `https://commons.wikimedia.org/wiki/File:${file}`, author, license, licenseUrl });
const BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0';

export const KINDS = [
  { id: 'water', label: 'Waterfalls & springs', icon: 'droplets', color: '#1d86c4' },
  { id: 'beach', label: 'Beaches & reefs', icon: 'umbrella', color: '#0d5a8c' },
  { id: 'heritage', label: 'Heritage', icon: 'church', color: '#a94a29' },
  { id: 'nature', label: 'Nature & views', icon: 'mountain', color: '#23774a' },
];

export const SPOTS = [
  {
    id: 'cambugahay', map: 'cambugahay', name: 'Cambugahay Falls', town: 'Lazi', kind: 'water', rating: [4.4, '4,500+'],
    photo: { src: 'cambugahay', alt: 'Turquoise pools and cascades of Cambugahay Falls under a green canopy', credit: commons('Cambugahay_Falls_at_Siguijor.jpg', 'MarvinBikolano', 'CC BY-SA 4.0', BY_SA_4) },
    fee: '₱50, plus about ₱10–20 parking. Rope swings about ₱20–50; bamboo raft about ₱100.',
    hours: 'About 7 AM to 5 PM. Closes after heavy rain.',
    best: 'Before 8 AM, ahead of the tour groups. Weekdays are calmer.',
    tips: ['About 130 to 180 steps down to the main pool; wear water shoes.', 'The upper tiers are quieter than the bottom pool.'],
    reads: [['Koobo', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-cambugahay-falls'], ['SuperCat', 'https://supercat.ph/blog/everything-you-need-to-know-about-cambugahay-falls-in-siquijor/']],
  },
  {
    id: 'lazi', map: 'lazi-church', name: 'Lazi Church & Convent', town: 'Lazi', kind: 'heritage', rating: [4.6, '850+'],
    photo: { src: 'lazi', alt: 'The wooden and coral-stone facade of the old Lazi Convent', credit: commons('Lazi_Convent_Facade.jpg', 'JeanneKikoy', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'Church free. The convent museum is about ₱20–30.',
    best: 'Pair it with Cambugahay and the balete tree, all in Lazi.',
    tips: ['A coral-stone church from the 1880s, with one of the largest old convents in the country across the road.', 'A working parish: cover shoulders and knees, and keep quiet during Mass.'],
    reads: [['Koobo', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-lazi'], ['BestOf', 'https://www.siquijorbestof.com/must-do/i/71940745/lazi-convent']],
  },
  {
    id: 'balete', map: 'balete', name: 'Old Enchanted Balete Tree', town: 'Lazi', kind: 'nature', rating: [4.2, '2,700+'],
    photo: { src: 'balete', alt: 'The giant old balete tree in Lazi with its hanging roots', credit: commons('Enchanted_Balete_Tree_in_Lazi.JPG', 'Lawrence Ruiz', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'About ₱20–30, plus parking.',
    hours: 'About 6 AM to 6 PM.',
    best: 'Early morning, before the crowds.',
    tips: ['A giant balete tree said to be centuries old, often quoted at 400 years.', 'Small fish in the spring-fed pool at its roots nibble your feet.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/must-do/i/71855817/old-enchanted-balete-tree']],
  },
  {
    id: 'paliton', map: 'paliton', name: 'Paliton Beach', town: 'San Juan', kind: 'beach', rating: [4.3, '770+'],
    photo: { src: 'paliton', alt: 'Palm trees and outrigger boats on the white sand of Paliton Beach', credit: commons('Paliton_Beach,_Siquijor,_Philippines.JPG', 'Checawey', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0') },
    fee: '₱20, plus ₱20 parking.',
    best: 'Late afternoon through sunset.',
    tips: ['The island’s classic sunset beach, with leaning palms, swings and food stalls.', 'The water is shallow and calm: better for wading and sunsets than long swims.'],
    reads: [['Koobo', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-paliton-beach'], ['BestOf', 'https://www.siquijorbestof.com/must-do/i/71912479/paliton-beach']],
  },
  {
    id: 'salagdoong', map: 'salagdoong', name: 'Salagdoong Beach', town: 'Maria', kind: 'beach', rating: [4.0, '610+'],
    photo: { src: 'salagdoong', alt: 'Cliff-jumping platforms above clear blue water at Salagdoong Beach', credit: commons('Salagdoong_Beach_(33216486854).jpg', 'Harry Fozzard', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0') },
    fee: '₱50. Parking ₱20 for a motorbike, ₱50 for a car.',
    best: 'High tide for the jumps; at low tide they’re unsafe.',
    tips: ['Jump platforms of several heights, up to about 10 m, and a white-sand cove.', 'Platforms sometimes close for repairs. No alcohol on the beach.'],
    reads: [['Koobo', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-salagdoong-beach'], ['BestOf', 'https://www.siquijorbestof.com/must-do/i/71940748/salagdoong-beach']],
  },
  {
    id: 'tubod', map: 'tubod', name: 'Tubod Marine Sanctuary', town: 'San Juan', kind: 'beach', rating: [4.4, '200+'],
    photo: { src: 'tubod', alt: 'An outrigger boat at sunset off Tubod Marine Sanctuary', credit: commons('Protected_Life.jpg', 'Jerche Amada', 'CC BY-SA 4.0', BY_SA_4) },
    fee: '₱100 to snorkel, about ₱100 for a mask and snorkel, ₱30–50 parking. A guide is optional (about ₱300).',
    hours: 'About 6 AM to 9 PM.',
    best: 'High tide on a calm morning, for the easiest entry and clearest water.',
    tips: ['Snorkel straight from the beach next to Coco Grove; turtles are often seen.', 'Don’t stand on or touch the coral.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/secret-adresses/i/71940715/tubod-marine-sanctuary']],
  },
  {
    id: 'capilay', map: 'capilay', name: 'Capilay Spring Park', town: 'San Juan', kind: 'water', rating: [4.5, '470+'],
    photo: { src: 'capilay', alt: 'The spring-fed public pool of Capilay Spring Park in San Juan', credit: commons('Capilay_Spring_Park_02.jpg', 'Lawrence Ruiz', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'Free, with free parking across the road.',
    best: 'Weekdays. Local families fill it on weekends.',
    tips: ['Cold, unchlorinated spring water in a big public pool in San Juan town, with shade and a playground.', 'An easy stop with kids, on the way to Paliton.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/must-do/i/71940688/capilay-spring-water-park']],
  },
  {
    id: 'lugnason', map: 'lugnason', name: 'Lugnason Falls', town: 'San Juan', kind: 'water', rating: [4.6, '940+'],
    photo: { src: 'lugnason', alt: 'Lugnason Falls pouring into a clear pool in the forest', credit: { page: 'https://www.flickr.com/photos/43846837@N00/8479247552', author: 'mabi2000', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0' }, via: 'Flickr' },
    fee: 'About ₱20–30. A guided walk to the upper falls is by donation.',
    best: 'A quieter alternative to Cambugahay.',
    tips: ['A steep, slippery path down to a deep, cool pool; wear shoes with grip.', 'Rope swing and jumps of about 3–8 m, with guides who can take you to smaller falls upstream.'],
    reads: [['Koobo', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-lugnason-falls'], ['BestOf', 'https://www.siquijorbestof.com/secret-adresses/i/72525978/lugnason-falls']],
  },
  {
    id: 'bandilaan', map: 'bandilaan', name: 'Mt. Bandilaan Nature Park', town: 'Siquijor', kind: 'nature', rating: [4.3, '210+'],
    photo: { src: 'bandilaan', alt: 'A black and white swallowtail butterfly on a leaf in the Mt. Bandilaan forest', credit: commons('Papilio_deiphobus_601482526.jpg', 'Michael Pongratz', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'), caption: 'Swallowtail in the Bandilaan forest' },
    fee: 'Free.',
    best: 'Early morning, for cooler air and clearer views.',
    tips: ['The island’s highest point: forest trails and a viewing tower about 150 steps up (some railings are missing).', 'The road up has potholes and slippery patches, so ride slowly.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/secret-adresses/i/72000641/mount-bandilaan']],
  },
  {
    id: 'cantabon', map: 'cantabon', name: 'Cantabon Cave', town: 'Siquijor', kind: 'nature', rating: [4.6, '500+'],
    fee: 'Guided only. Visitors in 2026 paid about ₱300 per person, or ₱500 per guide for up to 3. Confirm at the tourism office in Cantabon.',
    hours: 'Last entry around 5 PM.',
    tips: ['About 800 m in and the same way back, through narrow passages and water up to your waist.', 'Helmets and headlamps are provided. Wear water shoes and clothes that cover you.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/secret-adresses/i/71912425/cantabon-cave'], ['Cantabon or Sambulawan?', 'https://www.siquijorbestof.com/blog-1/i/98335923/siquijor-caves-cantabon-sambulawan']],
  },
  {
    id: 'siquijor-church', map: 'siquijor-church', name: 'Siquijor Church & Boulevard', town: 'Siquijor', kind: 'heritage', rating: [4.7, '120+'],
    photo: { src: 'siquijor-church', alt: 'The entrance of the St. Francis of Assisi Church in Siquijor town', credit: commons('Siquijor_Church_entrance_and_historical_marker.jpg', 'FroyAgta', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'Free.',
    best: 'Late afternoon, then sunset on the boulevard.',
    tips: ['St. Francis of Assisi Church, a parish since 1783, with the Welcome to Siquijor sign in front.', 'A short walk from the port, next to the boulevard and its I ❤ Siquijor sign.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/must-do/i/74346742/st-francis-church-signage']],
  },
  {
    id: 'pitogo', map: 'pitogo', name: 'Pitogo Cliff', town: 'San Juan', kind: 'nature', rating: [4.4, '890+'],
    photo: { src: 'pitogo', alt: 'Rocky cliffs and clear water at Pitogo Cliff', credit: commons('Pitogo_Cliff,_Siquijor.jpg', 'Kingprince2424', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/') },
    fee: '₱30, plus ₱10 parking.',
    hours: 'About 7 AM to 6 PM.',
    tips: ['Cliff jumps of several heights over clear water; check the tide first.', 'The stairs get photo queues; keep an eye on your bags.'],
    reads: [['BestOf', 'https://www.siquijorbestof.com/secret-adresses/i/72022946/pitogo-cliff']],
  },
];

/* ---------- Day plans from RLD ---------- */
// stops: [curated id, suggested time]. The route on the map follows real roads (src/data/routes.json).
export const PLANS = [
  {
    id: 'south', title: 'Falls & heritage', area: 'South coast, Lazi', icon: 'droplets', color: '#1d86c4',
    stops: [['cambugahay', '7:30 AM'], ['lazi-church', '10:30 AM'], ['balete', '12:00 NN'], ['capilay', '2:30 PM'], ['paliton', '5:00 PM']],
    fees: 'About ₱150–250 per person, plus your ride.',
    note: 'Beat the crowds at Cambugahay, then work back west and end with the sunset at Paliton.',
  },
  {
    id: 'east', title: 'Caves, hills & cliffs', area: 'Inland and the east, Maria', icon: 'mountain', color: '#23774a',
    stops: [['cantabon', '8:00 AM'], ['bandilaan', '10:00 AM'], ['salagdoong-forest', '12:00 NN'], ['salagdoong', '12:30 PM'], ['guiwanon', '4:30 PM']],
    fees: 'About ₱100 per person, plus the cave guide.',
    note: 'The cave and the mountain in the morning, a long swim and jumps at Salagdoong, and the mangroves on the way home (best at high tide).',
  },
  {
    id: 'west', title: 'Reefs, springs & sunset', area: 'West coast, San Juan', icon: 'fish', color: '#0d5a8c',
    stops: [['siquijor-church', '8:00 AM'], ['tubod', '9:30 AM'], ['lugnason', '1:00 PM'], ['pitogo', '3:00 PM'], ['paliton', '5:00 PM']],
    fees: 'About ₱250–350 per person with snorkel gear.',
    note: 'An easy day close to RLD: snorkel at Tubod, cool off at Lugnason, catch the sunset on the west coast.',
  },
];

/* ---------- Getting here and around ---------- */
export const GETTING_HERE = [
  {
    icon: 'ship', title: 'Ferry from Dumaguete', tag: 'Most common',
    lines: [
      'OceanJet fast craft: about 30–50 min, around ₱420 in tourist class (late 2026, with a fuel surcharge).',
      'Slower boats (Montenegro, Aleson and others): about 1–1.5 hours, from about ₱200–260.',
      'From Dumaguete airport to the pier: about 15–30 min by tricycle.',
    ],
  },
  {
    icon: 'ship', title: 'Ferry from Bohol or Cebu', tag: 'Island hopping',
    lines: [
      'OceanJet from Tagbilaran: twice a day, about 2 hours.',
      'From Cebu City, the same boat starts early morning or midday and stops in Tagbilaran: about 4 hours.',
    ],
  },
  {
    icon: 'plane', title: 'Fly in from Cebu', tag: 'Fastest',
    lines: [
      'Sunlight Air flies nonstop from Cebu to Siquijor (IQR), about 55 min, a few times a week.',
      'Schedules and fares change often, so check the airline before you book.',
    ],
  },
  {
    icon: 'tree-palm', title: 'Then on to RLD', tag: 'Last stretch',
    lines: [
      'RLD Resort is about 1.7 km from Siquijor Port and 4.6 km from Siquijor Airport: a short tricycle ride.',
      'Boats run reduced schedules, or none, on holidays like Christmas, New Year and Good Friday. Book ahead for Holy Week.',
    ],
  },
];

export const GETTING_AROUND = [
  { icon: 'bike', label: 'Scooter rental', price: '₱300–500 a day', note: 'Fuel extra; helmets are required.' },
  { icon: 'car', label: 'Tricycle, full day', price: '₱1,000–2,500', note: 'Per vehicle, depending on stops and group size.' },
  { icon: 'users', label: 'Multicab for groups', price: 'About ₱3,000 a day', note: 'A small van-like jeep, good for families.' },
  { icon: 'ticket', label: 'Entrance fees', price: '₱20–100 a stop', note: 'Cash only, so carry ₱20 and ₱50 notes.' },
];

export const GOOD_TO_KNOW = [
  { icon: 'receipt', title: 'Fee when you leave', text: 'Since February 2026, visitors pay a ₱50 Tourism Ecological Fee (₱40 for seniors and students; free for kids 6 and under and residents with ID) at the port or airport on the way out.' },
  { icon: 'banknote', title: 'Cash and ATMs', text: 'Most fees and small eateries are cash only. ATMs are in Siquijor town, Larena and San Juan, and the nearest is about 1.2 km from RLD.' },
  { icon: 'sun', title: 'Best time to visit', text: 'The dry season runs roughly November to May, with the calmest seas in March and April. Storms can stop boats, so leave a spare day at the end.' },
  { icon: 'shield-check', title: 'Ride safe', text: 'Wear a helmet and take the steep inland roads slowly, especially after rain. Not confident on a scooter? Hire a tricycle.' },
  { icon: 'cloud-rain', title: 'Waterfalls after rain', text: 'After heavy rain the falls run fast and murky and may close. Skip the rope swings until the water clears.' },
  { icon: 'church', title: 'Churches and healers', text: 'Churches are working parishes, so cover shoulders and knees. If you visit a traditional healer, ask before taking photos.' },
  { icon: 'zap', title: 'Power and signal', text: 'Power cuts happen island-wide and Wi-Fi drops with them. Download offline maps and keep your phone charged.' },
  { icon: 'calendar-heart', title: 'Busy dates', text: 'Holy Week is the busiest week of the year, with the Healing Festival at Mt. Bandilaan. Christmas to New Year comes close.' },
];
