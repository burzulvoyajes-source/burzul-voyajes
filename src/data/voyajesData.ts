export const BRAND = {
  name: 'Burzul Voyajes',
  tagline: 'Where Journeys Become Stories',
  logo: '/assets/aistudio/Burzul_Voyajes_Travel_Logo_2b519bb1.png',
  logoAlt: 'Burzul Voyajes — Where Journeys Become Stories',
  topBarText: 'Burzul Voyajes • Planned in Srinagar',
  topBarCta: 'Plan Your Trip',
  deskHeading: 'Burzul Voyajes Srinagar Desk',
  address: 'Near Public Park Saidpora Eidgah, Srinagar - 190011',
  phonePrimary: '+91-9906166386',
  phonePrimaryHref: 'tel:+919906166386',
  phoneSecondary: '+91-9103984812',
  phoneSecondaryHref: 'tel:+919103984812',
  email: 'burzulvoyajes@gmail.com',
  emailHref: 'mailto:burzulvoyajes@gmail.com',
  whatsappBase: 'https://wa.me/919906166386',
  instagramUrl: 'https://www.instagram.com/burzulvoyajes?gwpx=dGw0cHU0bjZzY2Qw',
  instagramHandle: '@burzulvoyajes',
  facebookUrl: 'https://www.facebook.com/share/1A7W6TdnAJ/',
  googleMapsUrl: 'https://maps.app.goo.gl/q8qntDeR7ayUr8qS9',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Saidpora+Eidgah,+Srinagar+190011,+Jammu+and+Kashmir&t=&z=15&ie=UTF8&iwloc=&output=embed',
  paymentQrImage: '/assets/aistudio/image_1fc4361f.png',
  proprietor: 'Husafa Ibni Bilal',
  footerCredit: 'Burzul Voyajes — Srinagar, Kashmir • Proprietor: Husafa Ibni Bilal',
} as const;

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Packages', to: '/packages' },
  { label: 'Destinations', to: '/destinations' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Payments', to: '/payments' },
  { label: 'Booking Terms', to: '/booking-terms' },
] as const;

export function buildWhatsAppUrl(message?: string): string {
  if (!message) return BRAND.whatsappBase;
  return `${BRAND.whatsappBase}?text=${encodeURIComponent(message)}`;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export type PackageCategory = 'Classic' | 'Honeymoon' | 'Snow & Winter' | 'Family' | 'Overland';

export interface TourPackage {
  slug: string;
  title: string;
  shortTitle: string;
  duration: string;
  subtitle: string;
  priceLabel: string;
  category: PackageCategory;
  image: string;
  imageAlt: string;
  featured?: boolean;
  itineraryHeading: string;
  whatsappMessage: string;
  summary: string;
  itinerary: ItineraryDay[];
  includes: string[];
  excludes: string[];
}

export const PRICE_NOTE =
  'Indicative price based on 3-star stay and twin sharing. Final cost depends on dates, group size, hotel and vehicle. Air/train tickets, Gondola and entry fees are extra.';

export const VEHICLE_NOTE = 'Subject to availability. Seating depends on luggage.';

export const IMAGES = {
  kashmirLake: '/src/assets/images/journey_kashmir_lake_1798272197977.jpg',
  burzilPass: '/src/assets/images/hero_burzil_pass_1798272197155.jpg',
  mountainLodge: '/src/assets/images/heritage_mountain_lodge_1798272197837.jpg',
  alpineMeadow: '/src/assets/images/journey_deosai_plateau_1798272200553.jpg',
  autumnValley: '/src/assets/images/journey_hunza_valley_1798272196469.jpg',
  ladakhMonastery: '/src/assets/images/ladakh_monastery_color_1798280763583.jpg',
  gulmargSnow: '/src/assets/images/gulmarg_snow_meadows_1798280167536.jpg',
  gulmargGondola: '/src/assets/images/gulmarg_gondola_hero_1798280759849.jpg',
  gulmargWinterTrail: '/src/assets/images/gulmarg_winter_trails_1798280761323.jpg',
  gurezValley: '/src/assets/images/gurez_valley_kashmir_1798280759600.jpg',
  mughalGardens: '/src/assets/images/srinagar_mughal_gardens_1798280169463.jpg',
  vehicleSedan: '/src/assets/images/vehicle_sedan_kashmir_1798281309517.jpg',
  vehicleCreta: '/src/assets/images/vehicle_creta_kashmir_1798281308794.jpg',
  vehicleErtiga: '/src/assets/images/vehicle_ertiga_kashmir_1798281310323.jpg',
  vehicleInnova: '/src/assets/images/vehicle_innova_crysta_1798281310838.jpg',
  vehicleTempo: '/src/assets/images/vehicle_tempo_traveller_1798281309271.jpg',
  stayThreeStar: '/src/assets/images/stay_three_star_1798281344729.jpg',
  stayFourStar: '/src/assets/images/stay_four_star_1798281346818.jpg',
  stayFiveStar: '/src/assets/images/stay_five_star_1798281344319.jpg',
  stayHouseboat: '/src/assets/images/stay_dal_houseboat_1798281346098.jpg',
} as const;

export const PACKAGES: TourPackage[] = [
  {
    slug: 'classic-kashmir',
    title: 'Classic Kashmir, 5 Nights / 6 Days',
    shortTitle: 'Classic Kashmir',
    duration: '5 Nights / 6 Days',
    subtitle: 'From ₹16,999 per person • Srinagar, Gulmarg, Pahalgam, Mughal Gardens & Sonamarg',
    priceLabel: 'From ₹16,999 per person',
    category: 'Classic',
    image: IMAGES.kashmirLake,
    imageAlt: 'Classic Kashmir',
    featured: true,
    itineraryHeading: '6-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Classic Kashmir, 5 Nights / 6 Days.',
    summary:
      'Our signature Kashmir circuit covering Dal Lake, Gulmarg meadows, Pahalgam’s Lidder Valley, Srinagar’s Mughal Gardens, and Sonamarg.',
    itinerary: [
      {
        day: 1,
        title: 'Srinagar arrival and shikara ride',
        description:
          'Airport pickup, transfer to hotel or houseboat, and a calm 1-hour sunset shikara ride on Dal Lake.',
      },
      {
        day: 2,
        title: 'Gulmarg day trip',
        description:
          'Approx. 2 hrs drive each way to Gulmarg’s alpine meadows, pine trails, and optional Gondola ride.',
      },
      {
        day: 3,
        title: 'Pahalgam',
        description:
          'Approx. 3 hrs drive via Pampore saffron fields to Pahalgam along the Lidder River.',
      },
      {
        day: 4,
        title: 'Return to Srinagar and Mughal Gardens',
        description:
          'Drive back to Srinagar and visit Nishat Bagh, Shalimar Bagh, and Chashme Shahi.',
      },
      {
        day: 5,
        title: 'Sonamarg day trip',
        description:
          'Approx. 2.5 to 3 hrs drive each way to Sonamarg (Meadow of Gold) and optional Thajiwas Glacier excursion.',
      },
      {
        day: 6,
        title: 'Airport drop',
        description:
          'Morning check-out (meals as per confirmed plan) and private transfer to Srinagar Airport for your departure flight.',
      },
    ],
    includes: [
      'Stay (hotels / houseboat as chosen)',
      'Meals as per confirmed plan',
      'Private cab for all transfers & sightseeing',
      'Shikara ride on Dal Lake',
    ],
    excludes: [
      'Air or train tickets',
      'Gondola cable car tickets',
      'Entry fees',
      'Pony rides & local union cabs',
      'Lunch and personal expenses',
    ],
  },
  {
    slug: 'kashmir-honeymoon-retreat',
    title: 'Kashmir Honeymoon Retreat, 5 Nights / 6 Days',
    shortTitle: 'Kashmir Honeymoon Retreat',
    duration: '5 Nights / 6 Days',
    subtitle: 'From ₹39,999 per couple • Dal Lake Houseboat, Gulmarg, Pahalgam & Srinagar',
    priceLabel: 'From ₹39,999 per couple',
    category: 'Honeymoon',
    image: IMAGES.mountainLodge,
    imageAlt: 'Kashmir Honeymoon Retreat mountain stay',
    featured: true,
    itineraryHeading: '6-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Kashmir Honeymoon Retreat, 5 Nights / 6 Days.',
    summary:
      'Unhurried days for couples with a traditional Dal Lake houseboat night, quiet pine-valley stays in Pahalgam, and scenic mountain drives.',
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Dal Lake houseboat check-in',
        description:
          'Private Srinagar Airport pickup, check-in to a Dal Lake houseboat, and a sunset shikara ride (special welcome extras on request, charged extra).',
      },
      {
        day: 2,
        title: 'Srinagar gardens & Boulevard evening',
        description:
          'Morning visits to Nishat Bagh, Shalimar Bagh, and Pari Mahal, followed by a relaxed evening by Dal Lake.',
      },
      {
        day: 3,
        title: 'Gulmarg alpine excursion',
        description:
          'Scenic drive through Tangmarg into Gulmarg for pine trails, meadow walks, and optional Phase 1 & 2 Gondola ride.',
      },
      {
        day: 4,
        title: 'Pahalgam via saffron fields',
        description:
          'Drive past Pampore saffron fields and Avantipura ruins to your riverside stay in Pahalgam.',
      },
      {
        day: 5,
        title: 'Pahalgam valleys & return to Srinagar',
        description:
          'Optional morning visit to Betaab Valley or Aru Valley by local union cab, then drive back to Srinagar.',
      },
      {
        day: 6,
        title: 'Departure transfer',
        description:
          'Check-out (meals as per confirmed plan) and private drop to Srinagar Airport.',
      },
    ],
    includes: [
      'Stay (boutique hotel & 1 night Dal Lake houseboat)',
      'Meals as per confirmed plan',
      'Private cab for all transfers & sightseeing',
      '1-hour sunset shikara ride on Dal Lake',
    ],
    excludes: [
      'Air or train tickets',
      'Gondola cable car tickets',
      'Entry fees & union cabs in Pahalgam',
      'Lunch and personal expenses',
    ],
  },
  {
    slug: 'gulmarg-snow-escape',
    title: 'Gulmarg Snow Escape, 3 Nights / 4 Days',
    shortTitle: 'Gulmarg Snow Escape',
    duration: '3 Nights / 4 Days',
    subtitle: 'From ₹15,499 per person • Srinagar, Tangmarg & Gulmarg',
    priceLabel: 'From ₹15,499 per person',
    category: 'Snow & Winter',
    image: IMAGES.gulmargSnow,
    imageAlt: 'Snow-covered meadows and pine trees in Gulmarg, Kashmir',
    featured: true,
    itineraryHeading: '4-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Gulmarg Snow Escape, 3 Nights / 4 Days.',
    summary:
      'A crisp winter getaway designed around Gulmarg’s snow meadows, Gondola views, and a cozy Srinagar evening by the lake.',
    itinerary: [
      {
        day: 1,
        title: 'Srinagar arrival & local sightseeing',
        description:
          'Airport pickup, hotel check-in, and a relaxed afternoon shikara ride on Dal Lake.',
      },
      {
        day: 2,
        title: 'Transfer to Gulmarg',
        description:
          'Drive to Gulmarg via Tangmarg (snow chains arranged locally when needed), evening at leisure in the snow.',
      },
      {
        day: 3,
        title: 'Gulmarg Gondola & meadow day',
        description:
          'Optional Gondola ride to Kongdoori and Apharwat, snow activities, and return drive to Srinagar in the evening.',
      },
      {
        day: 4,
        title: 'Srinagar Airport drop',
        description:
          'Morning check-out (meals as per confirmed plan) and private transfer to Srinagar Airport.',
      },
    ],
    includes: [
      'Stay in Srinagar & Gulmarg (as chosen)',
      'Meals as per confirmed plan',
      'Private cab for airport transfers & highway drives',
      'Shikara ride on Dal Lake',
    ],
    excludes: [
      'Air or train tickets',
      'Gondola tickets & ski equipment',
      'Mandatory Tangmarg snow chain vehicle charges',
      'Lunch and personal expenses',
    ],
  },
  {
    slug: 'pahalgam-lidder-valley',
    title: 'Pahalgam & Lidder Valley Break, 4 Nights / 5 Days',
    shortTitle: 'Pahalgam & Lidder Valley',
    duration: '4 Nights / 5 Days',
    subtitle: 'From ₹13,999 per person • Srinagar, Pampore, Pahalgam & Mughal Gardens',
    priceLabel: 'From ₹13,999 per person',
    category: 'Family',
    image: IMAGES.alpineMeadow,
    imageAlt: 'High alpine valley and river meadows of Pahalgam',
    itineraryHeading: '5-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Pahalgam & Lidder Valley Break, 4 Nights / 5 Days.',
    summary:
      'Built for families who prefer fewer hotel changes, gentle walks along the Lidder River, and comfortable private cab transfers.',
    itinerary: [
      {
        day: 1,
        title: 'Arrive in Srinagar',
        description:
          'Pickup from Srinagar Airport, transfer to hotel, and calm evening shikara ride on Dal Lake.',
      },
      {
        day: 2,
        title: 'Drive to Pahalgam',
        description:
          'Approx. 3 hrs drive past Pampore saffron fields and apple orchards into Pahalgam.',
      },
      {
        day: 3,
        title: 'Pahalgam valley sightseeing',
        description:
          'Leisure day beside the Lidder River with optional union cab visits to Aru Valley, Betaab Valley, and Chandanwari.',
      },
      {
        day: 4,
        title: 'Return to Srinagar & Mughal Gardens',
        description:
          'Drive back to Srinagar and explore Nishat Bagh, Shalimar Bagh, and Chashme Shahi.',
      },
      {
        day: 5,
        title: 'Airport drop',
        description:
          'Check-out (meals as per confirmed plan) followed by private transfer to Srinagar Airport.',
      },
    ],
    includes: [
      'Stay in family-friendly hotels / houseboat',
      'Meals as per confirmed plan',
      'Private cab for all transfers & sightseeing',
      'Shikara ride on Dal Lake',
    ],
    excludes: [
      'Air or train tickets',
      'Local union cabs inside Pahalgam',
      'Entry fees & pony rides',
      'Lunch and personal expenses',
    ],
  },
  {
    slug: 'kashmir-grand-family-circuit',
    title: 'Grand Family Kashmir Circuit, 6 Nights / 7 Days',
    shortTitle: 'Grand Family Kashmir',
    duration: '6 Nights / 7 Days',
    subtitle: 'From ₹21,499 per person • Srinagar, Gulmarg, Pahalgam, Doodhpathri & Sonamarg',
    priceLabel: 'From ₹21,499 per person',
    category: 'Family',
    image: IMAGES.autumnValley,
    imageAlt: 'Kashmir autumn valley landscape',
    itineraryHeading: '7-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Grand Family Kashmir Circuit, 6 Nights / 7 Days.',
    summary:
      'An extra day lets you slow down in the valleys and add Doodhpathri alongside Kashmir’s classic sights.',
    itinerary: [
      {
        day: 1,
        title: 'Srinagar arrival & shikara ride',
        description:
          'Airport pickup, transfer to hotel or houseboat, and a sunset shikara ride on Dal Lake.',
      },
      {
        day: 2,
        title: 'Mughal Gardens & Old Srinagar',
        description:
          'Visit Nishat Bagh, Shalimar Bagh, Chashme Shahi, and local craft markets.',
      },
      {
        day: 3,
        title: 'Gulmarg day trip',
        description:
          'Approx. 2 hrs drive each way for pine meadows, gentle trails, and optional Gondola ride.',
      },
      {
        day: 4,
        title: 'Doodhpathri meadow excursion',
        description:
          'Half-day scenic drive to the quiet green pastures and flowing streams of Doodhpathri.',
      },
      {
        day: 5,
        title: 'Pahalgam overnight',
        description:
          'Drive via Pampore saffron fields to Pahalgam and spend a restful night by the Lidder River.',
      },
      {
        day: 6,
        title: 'Sonamarg excursion',
        description:
          'Return via Srinagar towards Sonamarg (Meadow of Gold) for mountain views and optional Thajiwas Glacier excursion.',
      },
      {
        day: 7,
        title: 'Airport drop',
        description:
          'Morning check-out (meals as per confirmed plan) and private drop to Srinagar Airport.',
      },
    ],
    includes: [
      'Stay (hotels / houseboat as chosen)',
      'Meals as per confirmed plan',
      'Private cab for all transfers & sightseeing',
      'Shikara ride on Dal Lake',
    ],
    excludes: [
      'Air or train tickets',
      'Gondola tickets & entry fees',
      'Pony rides & local union cabs',
      'Lunch and personal expenses',
    ],
  },
  {
    slug: 'sonamarg-ladakh-overland',
    title: 'Sonamarg & Ladakh Overland, 7 Nights / 8 Days',
    shortTitle: 'Sonamarg & Ladakh Overland',
    duration: '7 Nights / 8 Days',
    subtitle: 'From ₹29,999 per person • Srinagar, Sonamarg, Kargil, Leh & Pangong Lake',
    priceLabel: 'From ₹29,999 per person',
    category: 'Overland',
    image: IMAGES.ladakhMonastery,
    imageAlt: 'Ladakh monastery overlooking high mountain valley',
    itineraryHeading: '8-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Sonamarg & Ladakh Overland, 7 Nights / 8 Days.',
    summary:
      'Road journey from Srinagar across Zoji La and Kargil into Leh, combining green Kashmir valleys with high-altitude Ladakh.',
    itinerary: [
      {
        day: 1,
        title: 'Srinagar arrival & Dal Lake evening',
        description:
          'Airport pickup, transfer to hotel or houseboat, and evening shikara ride.',
      },
      {
        day: 2,
        title: 'Srinagar to Kargil via Sonamarg',
        description:
          'Drive past Sonamarg meadows, Zoji La pass, and Drass into Kargil.',
      },
      {
        day: 3,
        title: 'Kargil to Leh',
        description:
          'Cross Fotu La with stops at Lamayuru Monastery, Magnetic Hill, and Sangam confluence.',
      },
      {
        day: 4,
        title: 'Leh local & acclimatization',
        description:
          'Light sightseeing covering Shanti Stupa, Leh Palace, and local market.',
      },
      {
        day: 5,
        title: 'Nubra Valley via Khardung La',
        description:
          'Drive over Khardung La into Nubra Valley for Diskit Monastery and Hunder sand dunes.',
      },
      {
        day: 6,
        title: 'Nubra Valley to Pangong Lake',
        description:
          'Scenic Shayok route to Pangong Tso with overnight camp or cottage stay.',
      },
      {
        day: 7,
        title: 'Pangong Lake to Leh',
        description:
          'Return to Leh over Chang La pass with evening free for shopping and rest.',
      },
      {
        day: 8,
        title: 'Leh Airport drop',
        description:
          'Morning check-out (meals as per confirmed plan) and private transfer to Kushok Bakula Rimpochee Airport.',
      },
    ],
    includes: [
      'Stay in Srinagar, Kargil, Leh, Nubra & Pangong',
      'Meals as per confirmed plan',
      'Private SUV/cab for the entire overland route',
      'Shikara ride on Dal Lake',
    ],
    excludes: [
      'Air tickets',
      'Inner line permits & monastery entry fees',
      'Oxygen cylinders & medical expenses',
      'Lunch, camel rides & personal expenses',
    ],
  },
  {
    slug: 'gurez-valley-escape',
    title: 'Gurez Valley Escape, 3 Nights / 4 Days',
    shortTitle: 'Gurez Valley Escape',
    duration: '3 Nights / 4 Days',
    subtitle: 'Price on request • Srinagar, Bandipora, Razdan Pass, Dawar & Tulail Valley',
    priceLabel: 'Price on request',
    category: 'Overland',
    image: IMAGES.gurezValley,
    imageAlt: 'Gurez Valley and Habba Khatoon peak beside the Kishanganga river in Kashmir',
    itineraryHeading: '4-Day Itinerary',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for Gurez Valley Escape, 3 Nights / 4 Days.',
    summary:
      'An offbeat high-valley journey over Razdan Pass to Dawar, Habba Khatoon peak, the turquoise Kishanganga River, and quiet wooden villages of Tulail.',
    itinerary: [
      {
        day: 1,
        title: 'Srinagar to Gurez Valley via Razdan Pass',
        description:
          'Morning pickup from Srinagar, scenic drive past Wular Lake and Bandipora over Razdan Pass (11,672 ft) into Dawar, Gurez Valley.',
      },
      {
        day: 2,
        title: 'Habba Khatoon & Kishanganga River',
        description:
          'Explore the iconic Habba Khatoon mountain viewpoint, Habba Khatoon spring, Dawar village lanes, and peaceful riverbanks along the Kishanganga.',
      },
      {
        day: 3,
        title: 'Tulail Valley excursion',
        description:
          'Drive deeper into the untouched villages and timber architecture of Tulail Valley (subject to road and local permissions), returning to Dawar for overnight stay.',
      },
      {
        day: 4,
        title: 'Return to Srinagar',
        description:
          'Morning check-out (meals as per confirmed plan) and scenic return drive over Razdan Pass to Srinagar hotel or airport.',
      },
    ],
    includes: [
      'Stay in Srinagar & Dawar (guesthouse / hotel as chosen)',
      'Meals as per confirmed plan',
      'Private SUV/cab for the entire Srinagar–Gurez route',
      'All highway transfers and valley sightseeing',
    ],
    excludes: [
      'Air or train tickets',
      'Entry fees & local permit formalities (if required)',
      'Lunch, activities & personal expenses',
      'Special extras (on request, charged extra)',
    ],
  },
];

export interface DestinationItem {
  slug: string;
  name: string;
  region: string;
  driveTime: string;
  bestSeason: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  relatedPackageSlug: string;
}

export const DESTINATIONS: DestinationItem[] = [
  {
    slug: 'srinagar-dal-lake',
    name: 'Srinagar & Dal Lake',
    region: 'Central Kashmir',
    driveTime: '25 min from Airport',
    bestSeason: 'Year-round',
    description:
      'Houseboats moored along mirror-still water, wooden shikaras at sunset, and centuries-old gardens framed by the Zabarwan hills.',
    highlights: ['Sunset shikara ride', 'Houseboat stay', 'Nishat & Shalimar Bagh', 'Old City craft lanes'],
    image: IMAGES.kashmirLake,
    imageAlt: 'Dal Lake and Srinagar mountains',
    relatedPackageSlug: 'classic-kashmir',
  },
  {
    slug: 'gulmarg',
    name: 'Gulmarg',
    region: 'Baramulla District',
    driveTime: 'Approx. 2 hrs from Srinagar',
    bestSeason: 'Dec–Mar (snow) • Apr–Oct (meadows)',
    description:
      'Broad alpine meadows, quiet pine trails, and the Gulmarg Gondola climbing toward Apharwat peak.',
    highlights: ['Gondola Phase 1 & 2', 'Pine forest walks', 'Winter snow sports', 'Meadow views'],
    image: IMAGES.gulmargSnow,
    imageAlt: 'Snow-covered alpine meadows and pine forest in Gulmarg, Kashmir',
    relatedPackageSlug: 'gulmarg-snow-escape',
  },
  {
    slug: 'pahalgam',
    name: 'Pahalgam',
    region: 'Anantnag District',
    driveTime: 'Approx. 3 hrs from Srinagar',
    bestSeason: 'Mar–Nov',
    description:
      'Set along the rushing Lidder River via the Pampore saffron fields, Pahalgam is a calm base for valley excursions and riverside stays.',
    highlights: ['Lidder River promenade', 'Pampore saffron route', 'Betaab & Aru Valleys', 'Chandanwari'],
    image: IMAGES.alpineMeadow,
    imageAlt: 'Pahalgam alpine meadows and river',
    relatedPackageSlug: 'pahalgam-lidder-valley',
  },
  {
    slug: 'sonamarg',
    name: 'Sonamarg',
    region: 'Ganderbal District',
    driveTime: 'Approx. 2.5–3 hrs from Srinagar',
    bestSeason: 'Apr–Oct',
    description:
      'Known as the Meadow of Gold, Sonamarg opens onto dramatic glaciers, turquoise meltwater streams, and the gateway road to Ladakh.',
    highlights: ['Thajiwas Glacier excursion', 'Sindh River valley', 'Zero Point drive (seasonal)', 'High-mountain vistas'],
    image: IMAGES.autumnValley,
    imageAlt: 'Golden valley landscape on the Sonamarg route',
    relatedPackageSlug: 'classic-kashmir',
  },
  {
    slug: 'mughal-gardens',
    name: 'Mughal Gardens',
    region: 'Srinagar Zabarwan Foothills',
    driveTime: '20–35 min from Dal Lake',
    bestSeason: 'Apr–Nov',
    description:
      'Terraced Persian-style gardens fed by mountain springs overlooking Dal Lake, including Nishat Bagh, Shalimar Bagh, and Chashme Shahi.',
    highlights: ['Nishat Bagh', 'Shalimar Bagh', 'Chashme Shahi', 'Chinar-shaded terraces'],
    image: IMAGES.mughalGardens,
    imageAlt: 'Terraced Mughal Gardens with fountains and chinar trees in Srinagar, Kashmir',
    relatedPackageSlug: 'kashmir-grand-family-circuit',
  },
  {
    slug: 'ladakh',
    name: 'Ladakh',
    region: 'Trans-Himalayan Overland',
    driveTime: '2 days road journey via Kargil',
    bestSeason: 'May–Sep',
    description:
      'High-altitude monasteries, vast passes, Nubra Valley dunes, and the shifting blues of Pangong Lake connected directly from Srinagar.',
    highlights: ['Zoji La & Kargil route', 'Lamayuru Monastery', 'Nubra Valley', 'Pangong Tso'],
    image: IMAGES.ladakhMonastery,
    imageAlt: 'Colorful Thiksey Monastery overlooking the Indus Valley in Ladakh',
    relatedPackageSlug: 'sonamarg-ladakh-overland',
  },
  {
    slug: 'gurez-valley',
    name: 'Gurez Valley',
    region: 'Bandipora District',
    driveTime: 'Approx. 5–6 hrs from Srinagar',
    bestSeason: 'May–Sep',
    description:
      'Tucked high behind Razdan Pass, Gurez offers wooden Dard-Shin villages, the pyramid peak of Habba Khatoon, and the turquoise Kishanganga River.',
    highlights: ['Razdan Pass', 'Habba Khatoon peak', 'Kishanganga River', 'Tulail Valley'],
    image: IMAGES.gurezValley,
    imageAlt: 'Gurez Valley and Habba Khatoon mountain peak in Kashmir',
    relatedPackageSlug: 'gurez-valley-escape',
  },
];

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  details: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'custom-itineraries',
    title: 'Custom Itineraries',
    description:
      'Day-by-day plans built around your flight timings, group pace, and seasonal road conditions across Kashmir and Ladakh.',
    details: [
      'Flexible nights between Srinagar, Gulmarg, Pahalgam & Sonamarg',
      'Realistic drive-time pacing planned locally in Srinagar',
      'Clear written breakdown of inclusions and exclusions',
    ],
  },
  {
    id: 'hotels-houseboats',
    title: 'Hotels & Houseboats',
    description:
      'Handpicked hotels and traditional Dal Lake or Nigeen Lake houseboats matched to your comfort level and budget.',
    details: [
      'Budget, deluxe, and boutique stay options',
      'Heating arrangements checked for winter trips',
      'Meals as per confirmed plan (tailored to your quote)',
    ],
  },
  {
    id: 'private-cabs',
    title: 'Private Cabs & Transfers',
    description:
      'Clean, well-maintained sedans, Innova/Crysta SUVs, and Tempo Travellers with experienced local Kashmiri drivers.',
    details: [
      'Srinagar Airport pickup and drop',
      'Point-to-point highway transfers and garden sightseeing',
      'Local guidance on snow-chain and union-cab zones',
    ],
  },
  {
    id: 'honeymoon-family',
    title: 'Honeymoon & Family Tours',
    description:
      'Thoughtful pacing for couples celebrating a honeymoon and multi-generational families needing comfortable stays.',
    details: [
      'Quiet houseboat evenings and sunset shikara rides',
      'Lower-fatigue hotel rotations for seniors and kids',
      'Flower bed, candlelight dinner, or cake arrangements (on request, charged extra)',
    ],
  },
  {
    id: 'gondola-snow-guidance',
    title: 'Snow & Gondola Guidance',
    description:
      'Practical local advice on Gulmarg Gondola booking slots, Tangmarg winter chains, and packing for mountain weather.',
    details: [
      'Clear timing guidance for online Gondola tickets',
      'Up-to-date Zoji La and Thajiwas road status tips',
      'Transparent info on local pony rides and sledges',
    ],
  },
  {
    id: 'group-corporate',
    title: 'Group & Corporate Trips',
    description:
      'Coordinated transport, multi-room hotel blocks, and dedicated on-ground support from our Srinagar desk.',
    details: [
      'Tempo Travellers and coach logistics',
      'Unified rooming and meal schedules',
      'Single point of contact via phone and WhatsApp',
    ],
  },
];

export interface BookingTermSection {
  title: string;
  points: string[];
}

export const BOOKING_TERMS: BookingTermSection[] = [
  {
    title: 'Booking Confirmation & Quotation',
    points: [
      'All package quotes are shared on request based on travel dates, number of guests, hotel/houseboat category, and vehicle type.',
      'A booking is confirmed only after receipt of the agreed advance deposit and written confirmation from our Srinagar desk.',
      'Room categories and houseboats are subject to availability at the time of booking confirmation.',
    ],
  },
  {
    title: 'Payments',
    points: [
      'An advance deposit is required to hold hotel rooms, houseboats, and private cabs.',
      'The remaining balance is payable prior to arrival or upon check-in in Srinagar, as mentioned in your confirmation voucher.',
      'Prices quoted exclude air/train tickets, optional activities, and personal expenses unless explicitly listed under Includes.',
    ],
  },
  {
    title: 'Cancellations & Rescheduling',
    points: [
      'Cancellation charges depend on the policies of the confirmed hotels, houseboats, and peak-season dates.',
      'Please notify our Srinagar desk by phone, email, or WhatsApp as early as possible if you need to cancel or change travel dates.',
      'Date changes are subject to availability and any seasonal rate differences.',
    ],
  },
  {
    title: 'Weather, Road & Mountain Conditions',
    points: [
      'High-altitude excursions such as Sonamarg, Thajiwas Glacier, Gulmarg Gondola, and Zoji La depend on weather and local authority advisories.',
      'Burzul Voyajes is not liable for additional costs caused by flight cancellations, landslides, heavy snowfall, or road closures beyond our control.',
      'Where a day trip cannot operate due to safety restrictions, our team will suggest the best practical alternative in the valley.',
    ],
  },
  {
    title: 'Local Union Cabs, Gondola & Entry Fees',
    points: [
      'As per local union regulations in Pahalgam, Sonamarg, and Tangmarg/Gulmarg, outside tourist vehicles may not cover certain inner sight-seeing loops or snow stretches.',
      'Charges for local union cabs, snow-chain 4x4 vehicles, pony rides, monument entry fees, and Gulmarg Gondola tickets are excluded from standard packages.',
      'Gondola tickets must be purchased directly online in advance on the official portal as slots sell out quickly in peak seasons.',
    ],
  },
  {
    title: 'Guest Responsibilities',
    points: [
      'Please carry valid government-issued photo ID for every traveller (required for hotel check-in and airport security).',
      'Guests travelling to high-altitude areas like Ladakh or Apharwat should consult a doctor beforehand if they have respiratory or heart conditions.',
      'Any loss, damage to hotel/houseboat property, or personal expenses (lunch, laundry, tips, shopping) are payable directly by the guest.',
    ],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How do I confirm a booking with Burzul Voyajes?',
    answer:
      'Share your travel dates and number of guests via the Contact form or WhatsApp. Once you approve the written quote, pay the agreed advance deposit via our UPI QR code on the Payments page and send the screenshot on WhatsApp to receive your confirmation voucher.',
  },
  {
    question: 'Are Gulmarg Gondola tickets included in packages?',
    answer:
      'No—Gondola tickets must be booked directly online on the official portal in advance because peak-season slots sell out quickly. Our Srinagar desk guides you on the best day and timing slot.',
  },
  {
    question: 'Why are local union cabs needed in Pahalgam, Sonamarg, or Tangmarg?',
    answer:
      'By local union regulations, outside tourist vehicles cannot operate certain inner sightseeing loops (like Betaab/Aru Valley in Pahalgam) or winter snow stretches from Tangmarg to Gulmarg. We explain these exact local charges upfront so there are no surprises.',
  },
  {
    question: 'Can I customize a package with a Dal Lake houseboat night?',
    answer:
      'Yes. Every Burzul Voyajes itinerary can be adjusted—whether you want 1 or 2 nights on a Dal Lake or Nigeen Lake houseboat, boutique hotels, fewer hotel changes for seniors, or extra time in Pahalgam and Doodhpathri.',
  },
  {
    question: 'What is the best time to visit Kashmir and Ladakh?',
    answer:
      'For snow in Gulmarg, plan December to March. For blooming gardens and green meadows, April to June is ideal. September to November brings golden Chinar autumn leaves. Ladakh overland via Zoji La typically operates May to September.',
  },
  {
    question: 'How do I get to your office in Srinagar?',
    answer:
      'Our desk is at Near Public Park Saidpora Eidgah, Srinagar - 190011 (about 25 minutes from Dal Lake). Open our Google Maps pin from the Contact page or call +91-9906166386 before visiting.',
  },
];

export interface VehicleItem {
  id: string;
  name: string;
  capacity: string;
  idealFor: string;
  image: string;
  imageAlt: string;
  whatsappMessage: string;
}

export const VEHICLES: VehicleItem[] = [
  {
    id: 'sedan',
    name: 'Sedan (Dzire / Etios)',
    capacity: 'Up to 4 guests',
    idealFor: 'Couples & small families with light luggage',
    image: IMAGES.vehicleSedan,
    imageAlt: 'White Sedan Dzire/Etios style car on a scenic Kashmir mountain road',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like to enquire about booking a Sedan (Dzire/Etios) for my Kashmir trip.',
  },
  {
    id: 'creta',
    name: 'Hyundai Creta',
    capacity: 'Up to 4 guests',
    idealFor: 'Extra ground clearance and smooth mountain comfort',
    image: IMAGES.vehicleCreta,
    imageAlt: 'White Hyundai Creta compact SUV overlooking green Kashmir hills',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like to enquire about booking a Hyundai Creta for my Kashmir trip.',
  },
  {
    id: 'ertiga',
    name: 'Ertiga',
    capacity: 'Up to 6 guests',
    idealFor: 'Practical 6-seater MPV for medium families',
    image: IMAGES.vehicleErtiga,
    imageAlt: 'Silver Maruti Ertiga family MPV on a scenic Kashmir river highway',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like to enquire about booking an Ertiga for my Kashmir trip.',
  },
  {
    id: 'innova-crysta',
    name: 'Innova / Innova Crysta',
    capacity: 'Up to 6 guests',
    idealFor: 'Spacious premium SUV ideal for long valley & Ladakh drives',
    image: IMAGES.vehicleInnova,
    imageAlt: 'White Toyota Innova Crysta on a scenic Pahalgam river road in Kashmir',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like to enquire about booking an Innova / Innova Crysta for my Kashmir trip.',
  },
  {
    id: 'tempo-traveller',
    name: 'Tempo Traveller',
    capacity: '12 to 17 guests',
    idealFor: 'Joint families, friends & corporate group tours',
    image: IMAGES.vehicleTempo,
    imageAlt: 'White Tempo Traveller tourist van parked on a Kashmir mountain highway',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like to enquire about booking a Tempo Traveller (12 to 17 guests) for my Kashmir trip.',
  },
];

export const VEHICLE_OPTIONS = [
  'Sedan (Dzire/Etios) — up to 4 guests',
  'Hyundai Creta — up to 4 guests',
  'Ertiga — up to 6 guests',
  'Innova / Innova Crysta — up to 6 guests',
  'Tempo Traveller — 12 to 17 guests',
  'Not sure yet (recommend for me)',
] as const;

export interface StayCategoryItem {
  id: string;
  title: string;
  tierLabel: string;
  priceNote: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  whatsappMessage: string;
}

export const STAY_CATEGORIES: StayCategoryItem[] = [
  {
    id: '3-star',
    title: '3-Star (Comfortable)',
    tierLabel: 'Base Package Category',
    priceNote: 'Included in indicative package prices (twin sharing)',
    description:
      'Clean, well-located hotels with warm hospitality, neat rooms, and practical heating options in winter.',
    highlights: ['Clean en-suite rooms', 'Twin/double sharing', 'Meals as per confirmed plan'],
    image: IMAGES.stayThreeStar,
    imageAlt: 'Clean comfortable 3-star Kashmiri hotel bedroom with mountain view',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like details for a 3-Star (comfortable) stay option for my Kashmir trip.',
  },
  {
    id: '4-star',
    title: '4-Star (Premium)',
    tierLabel: 'Upgrade Category',
    priceNote: 'Price on request',
    description:
      'Refined boutique properties and scenic valley resorts featuring spacious interiors, better views, and elevated dining.',
    highlights: ['Spacious upgraded rooms', 'Prime valley locations', 'Meals as per confirmed plan'],
    image: IMAGES.stayFourStar,
    imageAlt: 'Premium 4-star Kashmiri resort room with walnut woodwork and balcony',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like a quote for a 4-Star (premium) stay option for my Kashmir trip.',
  },
  {
    id: '5-star',
    title: '5-Star (Luxury)',
    tierLabel: 'Luxury Category',
    priceNote: 'Price on request',
    description:
      'Top-tier Himalayan resorts and heritage luxury hotels in Srinagar, Gulmarg, and Pahalgam with panoramic views.',
    highlights: ['Luxury suites & views', 'Full resort amenities', 'Meals as per confirmed plan'],
    image: IMAGES.stayFiveStar,
    imageAlt: 'Luxury 5-star Kashmir suite with fireplace and snowy mountain windows',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like a quote for a 5-Star (luxury) stay option for my Kashmir trip.',
  },
  {
    id: 'dal-lake-houseboat',
    title: 'Dal Lake Houseboat',
    tierLabel: 'Signature Kashmir Stay',
    priceNote: 'Price on request',
    description:
      'Classic carved cedarwood houseboats moored on calm Dal Lake waters, paired with sunset shikara rides.',
    highlights: ['Carved cedarwood interiors', 'Lakefront veranda', 'Meals as per confirmed plan'],
    image: IMAGES.stayHouseboat,
    imageAlt: 'Traditional carved cedarwood houseboat moored on Dal Lake with shikara boat',
    whatsappMessage:
      'Hi Burzul Voyajes, I would like a quote for a Dal Lake Houseboat stay for my Kashmir trip.',
  },
];

export const HOTEL_CATEGORY_OPTIONS = [
  '3-Star (comfortable)',
  '4-Star (premium)',
  '5-Star (luxury)',
  'Dal Lake Houseboat',
  'Mix of Hotel + Houseboat',
] as const;
