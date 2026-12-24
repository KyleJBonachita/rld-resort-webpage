// Island Guide content. Edit freely.
// Fees, fares and schedules were checked in December 2026 against the sources listed in SOURCES. They change often,
// so the page shows them as a guide. Coordinates come from OpenStreetMap; distances are worked out from RLD's pin.

export const CHECKED = 'December 2026';

export const SOURCES = {
  koobo: { name: 'Koobo: Siquijor Travel Guide (Dec 2026)', url: 'https://www.koobo.ph/siquijor/travel/guides/siquijor-travel-guide' },
  suroy: { name: 'Suroy.ph: Siquijor Travel Guide 2026', url: 'https://suroy.ph/siquijor-travel-guide/' },
  bestof: { name: 'Siquijor BestOf: 60 things to do (Nov 2026)', url: 'https://www.siquijorbestof.com/blog-1/i/98354064/things-to-do-in-siquijor' },
  inquirer: { name: 'Inquirer: Siquijor Tourism Ecological Fee', url: 'https://newsinfo.inquirer.net/2176045/siquijor-introduces-tourism-ecological-fee-to-support-sustainable-travel' },
  sunlight: { name: 'Sunlight Air: Cebu to Siquijor flights', url: 'https://www.sunlightair.ph/media-center/how-to-get-from-cebu-to-siquijor' },
  montenegro: { name: 'Montenegro Lines: Dumaguete to Siquijor fares', url: 'https://montenegrolines.com.ph/search_fares.php?dest=32&orig=29' },
  supercat: { name: 'SuperCat: Cambugahay Falls fees and tips', url: 'https://supercat.ph/blog/everything-you-need-to-know-about-cambugahay-falls-in-siquijor/' },
  osm: { name: 'OpenStreetMap (place locations)', url: 'https://www.openstreetmap.org/copyright' },
};

/* ---------- Around RLD: the "hotel surroundings" list, grouped like the booking sites do ---------- */
export const NEARBY = [
  {
    id: 'nearby', title: 'What’s nearby', icon: 'landmark',
    items: [
      { name: 'Siquijor Church & Welcome sign', lat: 9.2151, lng: 123.51395, note: 'Siquijor town' },
      { name: 'Siquijor Boulevard', lat: 9.21518, lng: 123.51031, note: 'Seafront by the port, best at sunset' },
      { name: 'Capilay Spring Park', lat: 9.15899, lng: 123.49344, note: 'Spring-fed pool in San Juan town · free' },
      { name: 'Guiwanon Spring Park', lat: 9.23209, lng: 123.56526, note: 'Mangrove boardwalk, best at high tide · about ₱10' },
      { name: 'Larena Park', lat: 9.24829, lng: 123.59131, note: 'Larena town center' },
    ],
  },
  {
    id: 'food', title: 'Restaurants & cafés', icon: 'utensils-crossed',
    items: [
      { name: 'The Big Belly Burger and Breakfast', lat: 9.21581, lng: 123.51407, note: 'Burgers near the port. Some map listings now show it as closed, so check first.' },
      { name: 'Dalahikan Grill Masters', lat: 9.16443, lng: 123.4864, note: 'Grill on the San Juan road' },
      { name: 'JJ’s Café', lat: 9.16828, lng: 123.48201, note: 'At JJ’s Backpackers, Solangon. Beach nights Fri–Sun from 9 PM (₱20 entry).' },
    ],
  },
  {
    id: 'nature', title: 'Natural beauty', icon: 'mountain',
    items: [
      { name: 'Lugnason Falls', lat: 9.14805, lng: 123.53414, note: 'Waterfall with a deep blue pool · ₱20' },
      { name: 'Cantabon Cave', lat: 9.18774, lng: 123.56399, note: 'Guided cave walk · ₱20 + guide' },
      { name: 'Mt. Bandilaan Nature Park', lat: 9.19046, lng: 123.58415, note: 'Highest point, forest trails · free' },
    ],
  },
  {
    id: 'beaches', title: 'Beaches in the neighbourhood', icon: 'umbrella',
    items: [
      { name: 'Siquijor Port beach', lat: 9.21443, lng: 123.50618, note: 'The strip beside the port and boulevard' },
      { name: 'Candanay Sur Beach', lat: 9.22556, lng: 123.52503, note: 'Quiet local coves east of town' },
      { name: 'Solangon Beach', lat: 9.17104, lng: 123.47718, note: 'Cafés and small resorts, San Juan' },
      { name: 'Maite Beach', lat: 9.15403, lng: 123.49552, note: 'Marine reserve, good snorkeling' },
      { name: 'Pontod Beach', lat: 9.17584, lng: 123.46443, note: 'Next to Paliton, sunset side' },
      { name: 'Paliton Beach', lat: 9.17836, lng: 123.46129, note: 'The classic sunset beach · ₱20' },
    ],
  },
  {
    id: 'arrive', title: 'Ports & closest airports', icon: 'plane',
    items: [
      { name: 'Siquijor Port', lat: 9.21891, lng: 123.512044, note: 'Ferries from Dumaguete and Bohol' },
      { name: 'Siquijor Airport (IQR)', lat: 9.20929, lng: 123.46788, note: 'Sunlight Air flights from Cebu' },
      { name: 'Larena Port', lat: 9.251288, lng: 123.590423, note: 'Slower boats and car ferries' },
      { name: 'Dumaguete–Sibulan Airport (DGT)', lat: 9.33395, lng: 123.3016, note: 'Across the strait: tricycle to the port, then the ferry', far: true },
      { name: 'Bohol–Panglao International Airport', lat: 9.5737, lng: 123.77097, note: 'Across the sea: ferry from Tagbilaran, about 2 hours', far: true },
    ],
  },
];

/* ---------- Top spots: photos, fees, best times, tips, reviews and further reading ---------- */
// photo: file name in public/images/guide (480 and 800 wide), with the Wikimedia Commons credit.
// map: the id in curated.js, so "Show on map" can fly the explorer there.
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
    id: 'cambugahay', map: 'cambugahay', name: 'Cambugahay Falls', town: 'Lazi', kind: 'water',
    photo: { src: 'cambugahay', alt: 'Turquoise pools and cascades of Cambugahay Falls under a green canopy', credit: commons('Cambugahay_Falls_at_Siguijor.jpg', 'MarvinBikolano', 'CC BY-SA 4.0', BY_SA_4) },
    fee: '₱50 entrance, plus ₱10–20 parking. Rope swing about ₱20–50, bamboo raft about ₱100.',
    hours: 'About 7–8 AM to 5 PM. Closed after heavy rain.',
    best: 'Before 8 AM, ahead of the tour vans. Weekdays are calmer.',
    tips: ['About 135 steps down to the main pool, so wear water shoes.', 'The upper tiers are quieter than the bottom pool.'],
    reviews: 'https://www.tripadvisor.com/Attraction_Review-g664445-d1550553-Reviews-Cambugahay_Falls-Siquijor_Island_Visayas.html',
    reads: [['Koobo guide', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-cambugahay-falls'], ['SuperCat tips', 'https://supercat.ph/blog/everything-you-need-to-know-about-cambugahay-falls-in-siquijor/']],
  },
  {
    id: 'lazi', map: 'lazi-church', name: 'Lazi Church & Convent', town: 'Lazi', kind: 'heritage',
    photo: { src: 'lazi', alt: 'The wooden and coral-stone facade of the old Lazi Convent', credit: commons('Lazi_Convent_Facade.jpg', 'JeanneKikoy', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'Church free. The convent, now the Siquijor Heritage Museum, about ₱20–30.',
    best: 'Pair it with Cambugahay and the balete tree, all in Lazi.',
    tips: ['A coral-stone church from the 1880s, and across the road one of the largest old convents in the country.', 'It is a working parish: cover shoulders and knees, and stay quiet during Mass.'],
    reads: [['Koobo Lazi guide', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-lazi'], ['BestOf: Lazi Convent', 'https://www.siquijorbestof.com/must-do/i/71940745/lazi-convent']],
  },
  {
    id: 'balete', map: 'balete', name: 'Old Enchanted Balete Tree', town: 'Lazi', kind: 'nature',
    photo: { src: 'balete', alt: 'The giant old balete tree in Lazi with its hanging roots', credit: commons('Enchanted_Balete_Tree_in_Lazi.JPG', 'Lawrence Ruiz', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'About ₱20 (some visitors report up to ₱50), plus parking.',
    best: '6–8 AM, before anyone else turns up.',
    tips: ['A strangler fig said to be 400 to 600 years old.', 'Small fish in the spring-fed pool at its roots nibble your feet.'],
    reads: [['BestOf guide', 'https://www.siquijorbestof.com/must-do/i/71855817/old-enchanted-balete-tree']],
  },
  {
    id: 'paliton', map: 'paliton', name: 'Paliton Beach', town: 'San Juan', kind: 'beach',
    photo: { src: 'paliton', alt: 'Palm trees and outrigger boats on the white sand of Paliton Beach', credit: commons('Paliton_Beach,_Siquijor,_Philippines.JPG', 'Checawey', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0') },
    fee: '₱20, plus ₱20 parking.',
    best: 'Late afternoon through sunset.',
    tips: ['The island’s classic sunset beach, with tree swings and small beach bars.', 'If the main stretch is busy, walk around the rocks to the next cove.'],
    reads: [['Koobo guide', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-paliton-beach'], ['BestOf guide', 'https://www.siquijorbestof.com/must-do/i/71912479/paliton-beach']],
  },
  {
    id: 'salagdoong', map: 'salagdoong', name: 'Salagdoong Beach', town: 'Maria', kind: 'beach',
    photo: { src: 'salagdoong', alt: 'Cliff-jumping platforms above clear blue water at Salagdoong Beach', credit: commons('Salagdoong_Beach_(33216486854).jpg', 'Harry Fozzard', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0') },
    fee: '₱50 entrance. Parking ₱20 for a motorbike or ₱50 for a car.',
    best: 'Combine it with the shady Salagdoong Forest road on the way down.',
    tips: ['Cliff-jumping platforms of about 5 and 10 m over deep water, plus a white-sand cove.', 'No alcohol on the beach. Water shoes help on the coral.'],
    reads: [['Koobo guide', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-salagdoong-beach'], ['BestOf guide', 'https://www.siquijorbestof.com/must-do/i/71940748/salagdoong-beach']],
  },
  {
    id: 'tubod', map: 'tubod', name: 'Tubod Marine Sanctuary', town: 'San Juan', kind: 'beach',
    photo: { src: 'tubod', alt: 'An outrigger boat at sunset off Tubod Marine Sanctuary', credit: commons('Protected_Life.jpg', 'Jerche Amada', 'CC BY-SA 4.0', BY_SA_4) },
    fee: '₱100 to snorkel, ₱100 for a mask and snorkel. An optional guide is about ₱300.',
    hours: 'About 6 AM to 9 PM.',
    tips: ['The easiest reef to reach from shore, beside Coco Grove. The resort’s own beach is for its guests.', 'Turtles are regular here. Give them space and don’t touch the coral.'],
    reads: [['BestOf guide', 'https://www.siquijorbestof.com/secret-adresses/i/71940715/tubod-marine-sanctuary']],
  },
  {
    id: 'capilay', map: 'capilay', name: 'Capilay Spring Park', town: 'San Juan', kind: 'water',
    photo: { src: 'capilay', alt: 'The spring-fed public pool of Capilay Spring Park in San Juan', credit: commons('Capilay_Spring_Park_02.jpg', 'Lawrence Ruiz', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'Free.',
    best: 'The dry season, December to May.',
    tips: ['Mountain-fed spring pools right in San Juan town, with shade and a playground.', 'A good stop with kids.'],
    reads: [['BestOf guide', 'https://www.siquijorbestof.com/must-do/i/71940688/capilay-spring-water-park']],
  },
  {
    id: 'lugnason', map: 'lugnason', name: 'Lugnason Falls', town: 'San Juan', kind: 'water',
    fee: '₱20.',
    best: 'A quieter alternative to Cambugahay.',
    tips: ['A smaller waterfall with a deep blue pool, after a short forest walk.', 'Ask at the entrance about the guided hike to Zodiac Falls behind it.'],
    reads: [['Koobo guide', 'https://www.koobo.ph/siquijor/travel/guides/siquijor-lugnason-falls'], ['BestOf guide', 'https://www.siquijorbestof.com/secret-adresses/i/72525978/lugnason-falls']],
  },
  {
    id: 'bandilaan', map: 'bandilaan', name: 'Mt. Bandilaan Nature Park', town: 'Siquijor', kind: 'nature',
    fee: 'Free.',
    best: 'Mornings, paired with Cantabon Cave nearby.',
    tips: ['The island’s highest point, with shady forest trails and a viewing tower.', 'In Holy Week it hosts the Healing Festival (next: 24–27 March 2027).'],
    reads: [['BestOf guide', 'https://www.siquijorbestof.com/secret-adresses/i/72000641/mount-bandilaan']],
  },
  {
    id: 'cantabon', map: 'cantabon', name: 'Cantabon Cave', town: 'Siquijor', kind: 'nature',
    fee: '₱20 entrance, plus ₱500 for a guide for up to 3 people (₱50 per extra person).',
    hours: 'Last entry around 5 PM.',
    best: 'Go with a group to split the guide fee.',
    tips: ['A guided walk of about 800 m past stalactites and through an underground stream.', 'Expect to get wet and muddy; wear shoes with grip.'],
    reads: [['BestOf guide', 'https://www.siquijorbestof.com/secret-adresses/i/71912425/cantabon-cave'], ['Cantabon or Sambulawan?', 'https://www.siquijorbestof.com/blog-1/i/98335923/siquijor-caves-cantabon-sambulawan']],
  },
  {
    id: 'siquijor-church', map: 'siquijor-church', name: 'Siquijor Church & Boulevard', town: 'Siquijor', kind: 'heritage',
    photo: { src: 'siquijor-church', alt: 'The entrance of the St. Francis of Assisi Church in Siquijor town', credit: commons('Siquijor_Church_entrance_and_historical_marker.jpg', 'FroyAgta', 'CC BY-SA 4.0', BY_SA_4) },
    fee: 'Free.',
    best: 'Sunset on the boulevard, a short ride from RLD.',
    tips: ['St. Francis of Assisi Church, a parish since 1783, with the Welcome to Siquijor sign in front.', 'The seafront boulevard by the port has the I ❤ Siquijor sign.'],
    reads: [['BestOf: church sign', 'https://www.siquijorbestof.com/must-do/i/74346742/st-francis-church-signage'], ['BestOf: boulevard sign', 'https://www.siquijorbestof.com/must-do/i/74346745/siquijor-boulevard-signage']],
  },
  {
    id: 'pitogo', map: 'pitogo', name: 'Pitogo Cliff', town: 'San Juan', kind: 'nature',
    photo: { src: 'pitogo', alt: 'Rocky cliffs and clear water at Pitogo Cliff', credit: commons('Pitogo_Cliff,_Siquijor.jpg', 'Kingprince2424', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/') },
    fee: '₱30, plus ₱10 parking.',
    tips: ['A small cliff park with wide sea views and a 3–4 m jump.', 'Keep an eye on your bags.'],
    reads: [['BestOf guide', 'https://www.siquijorbestof.com/secret-adresses/i/72022946/pitogo-cliff']],
  },
];

/* ---------- Day plans from RLD ---------- */
// stops: [spot or curated id, suggested time]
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
    fees: 'About ₱100 per person, plus ₱500 per group for the cave guide.',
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
      'OceanJet fast craft: about 30–50 min. ₱420 tourist class since 21 September 2026 (fuel surcharge).',
      'Slower boats (Montenegro, Aleson and others): about 1–1.5 hours, from about ₱200–260.',
      'From Dumaguete airport to the pier: about 15–30 min by tricycle, ₱120–150.',
    ],
    sources: ['koobo', 'montenegro'],
  },
  {
    icon: 'ship', title: 'Ferry from Bohol or Cebu', tag: 'Island hopping',
    lines: [
      'OceanJet from Tagbilaran: 7:30 AM and 3:20 PM, about 2 hours, ₱960 tourist class.',
      'From Cebu City, the same boat starts at 5:10 AM or 1:00 PM and stops in Tagbilaran: about 4 hours.',
    ],
    sources: ['koobo'],
  },
  {
    icon: 'plane', title: 'Fly in from Cebu', tag: 'Fastest',
    lines: [
      'Sunlight Air flies nonstop Cebu to Siquijor (IQR), about 55 min, a few times a week.',
      'Fares start from ₱488 one way before taxes. The schedule changes, so check before you book.',
    ],
    sources: ['sunlight', 'koobo'],
  },
  {
    icon: 'tree-palm', title: 'Then on to RLD', tag: 'Last stretch',
    lines: [
      'RLD Resort is about 1.7 km from Siquijor Port and 4.6 km from Siquijor Airport: a short tricycle ride.',
      'No ferries run on 25 December, 1 January or Good Friday. Book boats 1–2 weeks ahead for Holy Week and Christmas.',
    ],
    sources: ['koobo'],
  },
];

export const GETTING_AROUND = [
  { icon: 'bike', label: 'Scooter rental', price: '₱300–500 a day', note: 'Fuel extra, deposit often about ₱300. Helmets are required.' },
  { icon: 'car', label: 'Tricycle, full day', price: '₱1,000–2,500', note: 'Per vehicle, depending on stops and group size.' },
  { icon: 'users', label: 'Multicab for groups', price: 'About ₱3,000 a day', note: 'A small van-like jeep, good for families.' },
  { icon: 'ticket', label: 'Entrance fees', price: '₱20–100 a stop', note: 'Cash only, so carry ₱20 and ₱50 notes.' },
];

export const GOOD_TO_KNOW = [
  { icon: 'receipt', title: 'Fee when you leave', text: 'Since February 2026 there is a ₱50 Tourism Ecological Fee per person (₱40 for seniors and students; free for kids 6 and under and residents with ID). Pay it at the port or airport on the way out.', source: 'inquirer' },
  { icon: 'banknote', title: 'Cash and ATMs', text: 'Most fees and small restaurants are cash only. ATMs are in Siquijor town, Larena and San Juan; foreign cards pay about ₱250–300 per withdrawal.', source: 'koobo' },
  { icon: 'sun', title: 'Best time to visit', text: 'The dry season runs roughly November to May, with the driest weather and calmest crossings in March and April. Storms can stop boats, so leave a spare day at the end.', source: 'koobo' },
  { icon: 'shield-check', title: 'Ride safe', text: 'Scooter crashes are the most common way visitors get hurt. Wear a helmet, and take the steep inland roads to the falls slowly. Not confident? Hire a tricycle.', source: 'koobo' },
  { icon: 'cloud-rain', title: 'Waterfalls after rain', text: 'After heavy rain the falls run fast and murky and may close. Skip the rope swings until the water clears.', source: 'koobo' },
  { icon: 'church', title: 'Churches and healers', text: 'Churches are working parishes, so cover shoulders and knees. If you visit a traditional healer, ask before taking photos.', source: 'koobo' },
  { icon: 'zap', title: 'Power and signal', text: 'Power cuts happen island-wide and Wi-Fi drops with them. Download offline maps and keep your phone charged.', source: 'koobo' },
  { icon: 'calendar-heart', title: 'Busy dates', text: 'Holy Week is the busiest week of the year, with the Healing Festival at Mt. Bandilaan. Christmas to New Year comes close.', source: 'koobo' },
];
