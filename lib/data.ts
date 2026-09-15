export const images = {
  sigiriya: "https://images.unsplash.com/photo-1612862862126-865765df2ded?w=1200&q=80",
  train: "https://images.unsplash.com/photo-1704797389166-c7dac99fc633?w=1200&q=80",
  nineArchBridge: "https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=1200&q=80",
  teaHighlands: "https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=1200&q=80",
  yalaLeopard: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=1200&q=80",
  safariWild: "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1200&q=80",
  elephantHerd: "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=1200&q=80",
  elephantSafari: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80",
  galleLighthouse: "https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80",
  galleStreet: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=1200&q=80",
  kandyTemple: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&q=80",
  mirissaPalms: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1200&q=80",
  mirissaBeach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
  polonnaruwaRuins: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1200&q=80",
  knucklesMist: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80",
  wilpattuLake: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&q=80",
  arugamBaySurf: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&q=80",
  colomboSkyline: "https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?w=1200&q=80",
  colomboStreetFood: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80",
  colomboSpices: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1200&q=80",
  ayurvedaSpa: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&q=80",
  bentotaLagoon: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200&q=80",
  bentotaSpa: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80",
  bentotaWellness: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&q=80",
  ellaPeakHike: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200&q=80",
  ellaWaterfall: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200&q=80",
  ellaTrailActive: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80",
  hortonPlains: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80",
  eastCoastLagoon: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80",
  grandCircuitRoad: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80",
  safariJeep: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80",
  sigiriyaGardens: "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=1200&q=80",
  yalaSavanna: "https://images.unsplash.com/photo-1589802829985-817e51171b92?w=1200&q=80",
  sigiriyaPanoramic: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=1200&q=80",
};

export type Tour = {
  slug: string;
  title: string;
  eyebrow: string;
  image: string;
  destination: string;
  duration: number;
  rating: number;
  reviews: number;
  price: number;
  style: string;
  group: string;
  badge?: string;
  blurb: string;
};

export const tours: Tour[] = [
  {
    slug: "island-signature-journey",
    title: "The Island Signature Journey",
    eyebrow: "Culture · Wildlife · Coast",
    image: images.sigiriyaPanoramic,
    destination: "Sigiriya to Mirissa",
    duration: 9,
    rating: 4.9,
    reviews: 128,
    price: 1180,
    style: "Culture",
    group: "Private",
    badge: "Guest favourite",
    blurb: "Ancient cities, tea-country railways, a private safari and slow days beside the Indian Ocean.",
  },
  {
    slug: "tea-country-by-rail",
    title: "Tea Country by Rail",
    eyebrow: "Nature · Rail · Walking",
    image: images.train,
    destination: "Kandy to Ella",
    duration: 4,
    rating: 4.8,
    reviews: 76,
    price: 520,
    style: "Nature",
    group: "Private",
    badge: "Slow travel",
    blurb: "Ride the highland railway, walk through working tea estates and stay among cloud forests.",
  },
  {
    slug: "wild-south-safari",
    title: "Wild South Safari Escape",
    eyebrow: "Wildlife · Coast",
    image: images.safariWild,
    destination: "Yala & Tangalle",
    duration: 3,
    rating: 4.9,
    reviews: 84,
    price: 390,
    style: "Wildlife",
    group: "Private",
    badge: "Best seller",
    blurb: "Two carefully timed game drives, a naturalist guide and a quiet coastal finish.",
  },
  {
    slug: "ancient-kingdoms-weekender",
    title: "Ancient Kingdoms Weekender",
    eyebrow: "History · Food",
    image: images.polonnaruwaRuins,
    destination: "Dambulla & Sigiriya",
    duration: 2,
    rating: 4.7,
    reviews: 43,
    price: 260,
    style: "Culture",
    group: "Small group",
    badge: "Weekend",
    blurb: "Climb the rock fortress at first light and share a village lunch in the Cultural Triangle.",
  },
  {
    slug: "ella-active-escape",
    title: "Ella Active Escape",
    eyebrow: "Hiking · Nature",
    image: images.ellaTrailActive,
    destination: "Ella",
    duration: 3,
    rating: 4.8,
    reviews: 59,
    price: 340,
    style: "Adventure",
    group: "Private",
    blurb: "Sunrise trails, hidden waterfalls and tea-country picnics with a local hiking guide.",
  },
  {
    slug: "family-wildlife-week",
    title: "Family Wildlife Week",
    eyebrow: "Family · Wildlife",
    image: images.elephantHerd,
    destination: "Udawalawe to Galle",
    duration: 7,
    rating: 4.9,
    reviews: 66,
    price: 890,
    style: "Wildlife",
    group: "Private",
    badge: "Family pick",
    blurb: "A relaxed, child-friendly route with elephants, beaches and hands-on cultural stops.",
  },
  {
    slug: "galle-fort-coastal",
    title: "Galle Fort & Coastal Days",
    eyebrow: "Coast · Culture",
    image: images.galleStreet,
    destination: "Galle & Mirissa",
    duration: 5,
    rating: 4.8,
    reviews: 71,
    price: 640,
    style: "Culture",
    group: "Private",
    blurb: "Fort walks, bay sunsets and unhurried village stops along the southern shoreline.",
  },
  {
    slug: "knuckles-wilderness",
    title: "Knuckles Wilderness Trek",
    eyebrow: "Adventure · Nature",
    image: images.knucklesMist,
    destination: "Knuckles Range",
    duration: 4,
    rating: 4.7,
    reviews: 38,
    price: 480,
    style: "Adventure",
    group: "Private",
    badge: "Remote",
    blurb: "Cloud-forest trails, village stays and ridge views far from the main tourist circuit.",
  },
  {
    slug: "east-coast-lagoon",
    title: "East Coast Lagoon Escape",
    eyebrow: "Beach · Nature",
    image: images.eastCoastLagoon,
    destination: "Pasikudah to Arugam Bay",
    duration: 6,
    rating: 4.8,
    reviews: 52,
    price: 710,
    style: "Nature",
    group: "Private",
    blurb: "Calm lagoons, surf towns and quiet coves when the east coast is in season.",
  },
  {
    slug: "colombo-city-flavours",
    title: "Colombo City Flavours",
    eyebrow: "Food · Culture",
    image: images.colomboStreetFood,
    destination: "Colombo",
    duration: 2,
    rating: 4.6,
    reviews: 91,
    price: 210,
    style: "Food",
    group: "Small group",
    badge: "Weekend",
    blurb: "Markets, family kitchens and neighbourhood walks with a local food host.",
  },
  {
    slug: "wilpattu-quiet-safari",
    title: "Wilpattu Quiet Safari",
    eyebrow: "Wildlife · Nature",
    image: images.safariJeep,
    destination: "Wilpattu",
    duration: 3,
    rating: 4.9,
    reviews: 47,
    price: 420,
    style: "Wildlife",
    group: "Private",
    blurb: "Fewer vehicles, longer game drives and lakeside hides in Sri Lanka's oldest park.",
  },
  {
    slug: "ayurveda-reset-week",
    title: "Ayurveda Reset Week",
    eyebrow: "Wellness · Coast",
    image: images.ayurvedaSpa,
    destination: "Bentota",
    duration: 7,
    rating: 4.8,
    reviews: 55,
    price: 980,
    style: "Wellness",
    group: "Private",
    badge: "Restore",
    blurb: "Doctor-led treatments, garden meals and slow coastal mornings between sessions.",
  },
  {
    slug: "sigiriya-weekend-day",
    title: "Sigiriya Weekend Day Escape",
    eyebrow: "Culture · Photography",
    image: images.sigiriyaGardens,
    destination: "Sigiriya",
    duration: 1,
    rating: 4.8,
    reviews: 112,
    price: 95,
    style: "Culture",
    group: "Small group",
    badge: "Weekend",
    blurb: "Leave Saturday morning for the rock fortress, village lunch, and home by night.",
  },
  {
    slug: "galle-fort-day",
    title: "Galle Fort Coastal Day",
    eyebrow: "Coast · Culture · Food",
    image: images.galleLighthouse,
    destination: "Galle",
    duration: 1,
    rating: 4.7,
    reviews: 88,
    price: 85,
    style: "Culture",
    group: "Small group",
    badge: "Weekend",
    blurb: "Rampart walks, bay views, and a harbour lunch that fits a single free day.",
  },
  {
    slug: "udawalawe-elephant-day",
    title: "Udawalawe Elephant Day",
    eyebrow: "Wildlife · Photography",
    image: images.elephantSafari,
    destination: "Udawalawe",
    duration: 1,
    rating: 4.8,
    reviews: 96,
    price: 120,
    style: "Wildlife",
    group: "Small group",
    badge: "Weekend",
    blurb: "A full-day jeep safari among elephant herds, with a lakeside picnic stop.",
  },
  {
    slug: "yala-safari-weekend",
    title: "Yala Safari Weekend",
    eyebrow: "Wildlife · Coast",
    image: images.yalaLeopard,
    destination: "Yala",
    duration: 2,
    rating: 4.9,
    reviews: 74,
    price: 310,
    style: "Wildlife",
    group: "Private",
    badge: "Weekend",
    blurb: "Two timed game drives and a quiet night near the park for leopard country.",
  },
  {
    slug: "mirissa-coast-day",
    title: "Mirissa Coast Day",
    eyebrow: "Beach · Ocean",
    image: images.mirissaBeach,
    destination: "Mirissa",
    duration: 1,
    rating: 4.7,
    reviews: 81,
    price: 90,
    style: "Beach",
    group: "Small group",
    badge: "Weekend",
    blurb: "Beach morning, optional whale watch window, and sunset on the south coast.",
  },
  {
    slug: "bentota-lagoon-weekend",
    title: "Bentota Lagoon Weekend",
    eyebrow: "Beach · Lagoon",
    image: images.bentotaLagoon,
    destination: "Bentota",
    duration: 2,
    rating: 4.8,
    reviews: 63,
    price: 280,
    style: "Beach",
    group: "Private",
    badge: "Weekend",
    blurb: "Lagoon boat time, soft sand, and an overnight stay beside the Indian Ocean.",
  },
  {
    slug: "ella-peak-day",
    title: "Ella Peak Day Hike",
    eyebrow: "Adventure · Hiking",
    image: images.ellaPeakHike,
    destination: "Ella",
    duration: 1,
    rating: 4.8,
    reviews: 105,
    price: 75,
    style: "Adventure",
    group: "Small group",
    badge: "Weekend",
    blurb: "Little Adam's Peak at sunrise, Nine Arch views, and tea-country air in one day.",
  },
  {
    slug: "ella-trail-weekend",
    title: "Ella Trail Weekend",
    eyebrow: "Adventure · Nature",
    image: images.ellaWaterfall,
    destination: "Ella",
    duration: 2,
    rating: 4.8,
    reviews: 58,
    price: 290,
    style: "Adventure",
    group: "Private",
    badge: "Weekend",
    blurb: "Two days of ridge walks, waterfall dips, and a highland overnight stay.",
  },
  {
    slug: "horton-plains-day",
    title: "Horton Plains Day Walk",
    eyebrow: "Nature · Hiking",
    image: images.hortonPlains,
    destination: "Horton Plains",
    duration: 1,
    rating: 4.7,
    reviews: 69,
    price: 110,
    style: "Nature",
    group: "Small group",
    badge: "Weekend",
    blurb: "Cloud-forest trails to World's End and Baker's Falls before the drive home.",
  },
  {
    slug: "tea-country-overnight",
    title: "Tea Country Overnight",
    eyebrow: "Nature · Rail",
    image: images.teaHighlands,
    destination: "Nuwara Eliya to Ella",
    duration: 2,
    rating: 4.8,
    reviews: 54,
    price: 300,
    style: "Nature",
    group: "Private",
    badge: "Weekend",
    blurb: "Estate walks, highland air, and a slow overnight in tea country.",
  },
  {
    slug: "bentota-spa-day",
    title: "Bentota Spa Day",
    eyebrow: "Wellness · Coast",
    image: images.bentotaSpa,
    destination: "Bentota",
    duration: 1,
    rating: 4.7,
    reviews: 47,
    price: 130,
    style: "Wellness",
    group: "Private",
    badge: "Weekend",
    blurb: "Ayurveda treatments, garden lunch, and a quiet beach hour before evening.",
  },
  {
    slug: "bentota-wellness-weekend",
    title: "Bentota Wellness Weekend",
    eyebrow: "Wellness · Spa",
    image: images.bentotaWellness,
    destination: "Bentota",
    duration: 2,
    rating: 4.8,
    reviews: 39,
    price: 340,
    style: "Wellness",
    group: "Private",
    badge: "Weekend",
    blurb: "Two days of spa treatments, garden meals, and slow coastal mornings.",
  },
  {
    slug: "colombo-spice-day",
    title: "Colombo Spice & Market Day",
    eyebrow: "Food · Markets",
    image: images.colomboSpices,
    destination: "Colombo",
    duration: 1,
    rating: 4.6,
    reviews: 72,
    price: 70,
    style: "Food",
    group: "Small group",
    badge: "Weekend",
    blurb: "Spice stalls, street snacks, and a family kitchen lunch in one hungry day.",
  },
  {
    slug: "island-grand-circuit",
    title: "Island Grand Circuit",
    eyebrow: "Culture · Wildlife · Coast",
    image: images.grandCircuitRoad,
    destination: "Colombo to Mirissa",
    duration: 12,
    rating: 4.9,
    reviews: 41,
    price: 1680,
    style: "Culture",
    group: "Private",
    badge: "Grand tour",
    blurb: "Twelve unhurried days across ancient cities, wildlife parks, tea country and the south coast.",
  },
];

export type DurationBucket =
  | "weekend-day"
  | "2-days"
  | "3-5-days"
  | "7-9-days"
  | "10-plus-days";

const INTEREST_SYNONYMS: Record<string, string[]> = {
  wildlife: ["wildlife", "safari", "elephant", "leopard", "game drive", "park"],
  culture: ["culture", "history", "fort", "temple", "kingdom", "heritage", "village"],
  nature: ["nature", "forest", "tea", "highland", "trail", "cloud", "plains"],
  beach: ["beach", "coast", "lagoon", "ocean", "bay", "surf", "sand"],
  food: ["food", "market", "spice", "kitchen", "lunch", "flavours", "flavors"],
  adventure: ["adventure", "hike", "hiking", "peak", "trail", "trek", "active"],
  wellness: ["wellness", "spa", "ayurveda", "reset", "treatment", "restore"],
  photography: ["photography", "photo", "sunrise", "fortress", "views", "scenic"],
};

export function tourMatchesDuration(tour: Tour, bucket: DurationBucket): boolean {
  switch (bucket) {
    case "weekend-day":
      return tour.duration === 1;
    case "2-days":
      return tour.duration === 2;
    case "3-5-days":
      return tour.duration >= 3 && tour.duration <= 5;
    case "7-9-days":
      return tour.duration >= 7 && tour.duration <= 9;
    case "10-plus-days":
      return tour.duration >= 10;
    default:
      return false;
  }
}

function interestScore(tour: Tour, love: string): number {
  const normLove = love.toLowerCase().trim();
  const searchTerms = INTEREST_SYNONYMS[normLove] ?? [normLove];

  const targetText = [
    tour.style,
    tour.eyebrow,
    tour.title,
    tour.destination,
    tour.blurb,
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  for (const term of searchTerms) {
    if (targetText.includes(term)) {
      if (tour.style.toLowerCase().includes(term)) {
        score += 3;
      } else {
        score += 1;
      }
    }
  }
  return score;
}

export function rankToursForPlanner(
  durationBucket: DurationBucket,
  loveString: string,
  limit = 2
): Tour[] {
  const loves = loveString
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const matchingTours = tours.filter((t) => tourMatchesDuration(t, durationBucket));
  const fallbackTours = tours.filter((t) => !tourMatchesDuration(t, durationBucket));

  const pool = matchingTours.length > 0 ? matchingTours : fallbackTours;
  const usingFallback = matchingTours.length === 0;

  const scored = pool
    .map((tour) => {
      let score = 0;
      if (loves.length > 0) {
        for (const love of loves) {
          score += interestScore(tour, love);
        }
      } else {
        score = tour.rating * 10;
      }

      if (tour.badge === "Weekend" && !usingFallback) score += 10;
      if (usingFallback) score += tour.duration * 10;

      return { tour, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, Math.min(limit, scored.length)).map((s) => s.tour);
}

export function getRecommendedTours(current: Tour, limit = 3): Tour[] {
  const others = tours.filter((t) => t.slug !== current.slug);

  const byStyle = others
    .filter((t) => t.style === current.style)
    .sort((a, b) => b.rating - a.rating);

  if (byStyle.length >= limit) {
    return byStyle.slice(0, limit);
  }

  const styleSlugs = new Set(byStyle.map((t) => t.slug));
  const fillers = others
    .filter((t) => !styleSlugs.has(t.slug))
    .sort((a, b) => {
      const durationDiff =
        Math.abs(a.duration - current.duration) - Math.abs(b.duration - current.duration);
      if (durationDiff !== 0) return durationDiff;
      return b.rating - a.rating;
    });

  return [...byStyle, ...fillers].slice(0, limit);
}

export type Guide = {
  slug: string;
  name: string;
  role: string;
  base: string;
  rating: number;
  reviews: number;
  years: number;
  languages: string[];
  initials: string;
  color: string;
  bio: string;
  image?: string;
};

export const guides: Guide[] = [
  {
    slug: "kasun-perera",
    name: "Kasun Perera",
    role: "Wildlife & cultural specialist",
    base: "Kandy",
    rating: 4.9,
    reviews: 176,
    years: 8,
    languages: ["English", "Sinhala", "German"],
    initials: "KP",
    color: "#e2a66f",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    bio: "I grew up between Kandy's hill country and the forests of the Cultural Triangle. My favourite journeys connect wildlife with the everyday stories of the people who live here.",
  },
  {
    slug: "nadeesha-silva",
    name: "Nadeesha Silva",
    role: "Food & heritage storyteller",
    base: "Colombo",
    rating: 4.9,
    reviews: 94,
    years: 6,
    languages: ["English", "Sinhala", "French"],
    initials: "NS",
    color: "#d6bb75",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
    bio: "I design journeys around family kitchens, markets and the layered histories of our cities. Guests leave with recipes, stories and many new friends.",
  },
  {
    slug: "malith-jayawardena",
    name: "Malith Jayawardena",
    role: "Highland trekking guide",
    base: "Ella",
    rating: 4.8,
    reviews: 112,
    years: 10,
    languages: ["English", "Sinhala", "Tamil"],
    initials: "MJ",
    color: "#7ca28d",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    bio: "The hills are home. I lead small groups along quiet estate paths and explain how the landscape, railway and tea culture fit together.",
  },
  {
    slug: "ishara-fernando",
    name: "Ishara Fernando",
    role: "Coastal & surf guide",
    base: "Mirissa",
    rating: 4.8,
    reviews: 88,
    years: 7,
    languages: ["English", "Sinhala"],
    initials: "IF",
    color: "#8fb3a8",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&q=80",
    bio: "I read tides, light and local fishing rhythms. Guests get the south coast beyond the postcard stops.",
  },
  {
    slug: "ranjani-de-silva",
    name: "Ranjani De Silva",
    role: "Cultural Triangle host",
    base: "Sigiriya",
    rating: 4.9,
    reviews: 103,
    years: 9,
    languages: ["English", "Sinhala", "Japanese"],
    initials: "RD",
    color: "#c9a27a",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80",
    bio: "Temples, village kitchens and early rock climbs are my craft. I keep days paced and personal.",
  },
  {
    slug: "tharindu-bandara",
    name: "Tharindu Bandara",
    role: "Safari naturalist",
    base: "Yala",
    rating: 4.9,
    reviews: 141,
    years: 11,
    languages: ["English", "Sinhala", "Tamil"],
    initials: "TB",
    color: "#9a8f6e",
    image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&q=80",
    bio: "I track behaviour more than checklists. Quiet drives and patient watching make the difference.",
  },
  {
    slug: "amaya-wickramasinghe",
    name: "Amaya Wickramasinghe",
    role: "Family journey planner",
    base: "Colombo",
    rating: 4.7,
    reviews: 67,
    years: 5,
    languages: ["English", "Sinhala"],
    initials: "AW",
    color: "#b7a08c",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80",
    bio: "I design routes that work for mixed ages without feeling diluted—playful stops, soft pacing, clear logistics.",
  },
  {
    slug: "dilshan-perera",
    name: "Dilshan Perera",
    role: "Photography guide",
    base: "Nuwara Eliya",
    rating: 4.8,
    reviews: 79,
    years: 8,
    languages: ["English", "Sinhala"],
    initials: "DP",
    color: "#6f8f86",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
    bio: "Golden-hour railways, misty tea fields and wildlife silhouettes. I plan for light first.",
  },
  {
    slug: "samantha-jayasuriya",
    name: "Samantha Jayasuriya",
    role: "Wellness & garden host",
    base: "Bentota",
    rating: 4.9,
    reviews: 58,
    years: 6,
    languages: ["English", "Sinhala", "German"],
    initials: "SJ",
    color: "#a3b58d",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    bio: "I connect guests with Ayurveda gardens, quiet coastal walks and cooks who grow what they serve.",
  },
];

export type Destination = {
  name: string;
  copy: string;
  image: string;
  count: string;
};

export const destinations: Destination[] = [
  { name: "Ella", copy: "Tea hills, waterfalls and mountain trails", image: images.nineArchBridge, count: "12 journeys" },
  { name: "Sigiriya", copy: "Ancient kingdoms and forest horizons", image: images.sigiriya, count: "9 journeys" },
  { name: "Yala", copy: "Wild encounters in the dry zone", image: images.yalaSavanna, count: "7 journeys" },
  { name: "Galle", copy: "Ramparts, lanes and Indian Ocean light", image: images.galleLighthouse, count: "8 journeys" },
  { name: "Kandy", copy: "Temple city and highland gateway", image: images.kandyTemple, count: "10 journeys" },
  { name: "Mirissa", copy: "Bay mornings and slow coastal evenings", image: images.mirissaPalms, count: "6 journeys" },
  { name: "Wilpattu", copy: "Quiet lakes and classic safari country", image: images.wilpattuLake, count: "5 journeys" },
  { name: "Arugam Bay", copy: "East-coast surf and lagoon villages", image: images.arugamBaySurf, count: "4 journeys" },
  { name: "Colombo", copy: "Markets, kitchens and city stories", image: images.colomboSkyline, count: "5 journeys" },
];

export const itinerary = [
  ["Day 01", "Welcome to the island", "Colombo → Sigiriya", "Airport greeting, a relaxed local lunch and private transfer north. Settle into a garden hotel beneath Sigiriya."],
  ["Day 02", "Sigiriya at first light", "Sigiriya", "Climb the rock fortress before the heat, visit a village kitchen and take a sunset nature walk."],
  ["Day 03", "Temples and hill country", "Dambulla → Kandy", "Explore Dambulla's cave temple before winding into the hills for an evening in Kandy."],
  ["Day 04", "The highland railway", "Kandy → Ella", "Board one of Asia's most scenic rail journeys and arrive in Ella for a slow evening."],
  ["Day 05", "Tea trails and waterfalls", "Ella", "Walk a quiet tea-estate trail, meet a local producer and picnic beside a waterfall."],
  ["Day 06", "Into the wild", "Ella → Yala", "Descend to the dry zone and take an afternoon safari with a resident naturalist."],
  ["Day 07–09", "The southern coast", "Yala → Mirissa", "Finish with two unhurried coastal days, a Galle Fort walk and a private departure transfer."],
];

export const bookings = [
  { id: "SJ-1084", guest: "Emma & Noah", tour: "Island Signature Journey", date: "18 Oct 2026", value: "$2,360", status: "New request" },
  { id: "SJ-1079", guest: "Maya Patel", tour: "Tea Country by Rail", date: "05 Nov 2026", value: "$520", status: "Reviewing" },
  { id: "SJ-1072", guest: "Lars Jensen", tour: "Wild South Safari", date: "22 Sep 2026", value: "$780", status: "Confirmed" },
  { id: "SJ-1068", guest: "Sofia Martin", tour: "Family Wildlife Week", date: "11 Dec 2026", value: "$3,560", status: "Payment pending" },
  { id: "SJ-1061", guest: "Hiro Tanaka", tour: "Ancient Kingdoms Weekender", date: "03 Oct 2026", value: "$520", status: "Confirmed" },
  { id: "SJ-1055", guest: "Clara & Ben", tour: "Ella Active Escape", date: "19 Nov 2026", value: "$680", status: "New request" },
  { id: "SJ-1049", guest: "Omar Hassan", tour: "Galle Fort & Coastal Days", date: "08 Jan 2027", value: "$1,280", status: "Reviewing" },
  { id: "SJ-1042", guest: "Priya Nair", tour: "Wilpattu Quiet Safari", date: "14 Feb 2027", value: "$840", status: "Confirmed" },
  { id: "SJ-1036", guest: "Tom Hughes", tour: "Knuckles Wilderness Trek", date: "27 Oct 2026", value: "$960", status: "Payment pending" },
  { id: "SJ-1028", guest: "Elena Rossi", tour: "Ayurveda Reset Week", date: "02 Mar 2027", value: "$1,960", status: "New request" },
  { id: "SJ-1021", guest: "James Okonkwo", tour: "East Coast Lagoon Escape", date: "16 Jul 2026", value: "$1,420", status: "Confirmed" },
  { id: "SJ-1014", guest: "Aisha Rahman", tour: "Colombo City Flavours", date: "29 Sep 2026", value: "$420", status: "Reviewing" },
];

/**
 * matchTours – object-arg wrapper used by the Trip Planner page.
 * Maps { days, party, loves, limit } → rankToursForPlanner(durationBucket, loveString, limit)
 */
export function matchTours({
  days,
  party: _party,
  loves,
  limit = 3,
}: {
  days: DurationBucket;
  party?: string;
  loves?: string[];
  limit?: number;
}): Tour[] {
  const loveString = Array.isArray(loves) ? loves.join(", ") : (loves ?? "");
  return rankToursForPlanner(days, loveString, limit);
}

export type Testimonial = {
  id?: number;
  name: string;
  country: string;
  avatar?: string | null;
  tourSlug?: string | null;
  tourTitle?: string | null;
  guideName?: string | null;
  rating: number;
  title: string;
  content: string;
  travelDate: string;
  isFeatured: number;
  sortOrder?: number;
  isDeleted?: number;
  createdAt?: string;
};

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Dr. Alistair & Clara Vance",
    country: "United Kingdom",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80",
    tourSlug: "island-signature-journey",
    tourTitle: "The Island Signature Journey",
    guideName: "Kasun Perera",
    rating: 5,
    title: "An unhurried masterpiece of local insight and warmth",
    content: "We were looking for something far removed from the cookie-cutter tour buses. Kasun orchestrated nine glorious days with absolute precision—early morning Sigiriya climbs without any crowds, intimate village lunches, and a breathtaking tea estate walk. Serendib Journeys made Sri Lanka feel like home.",
    travelDate: "February 2026",
    isFeatured: 1,
    sortOrder: 1,
    isDeleted: 0,
  },
  {
    id: 2,
    name: "Charlotte & Liam Davies",
    country: "Australia",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80",
    tourSlug: "tea-country-by-rail",
    tourTitle: "Tea Country by Rail",
    guideName: "Malith Jayawardena",
    rating: 5,
    title: "Highland rail and cloud forests beyond our wildest expectations",
    content: "The train ride from Kandy to Ella was magical, but what made it truly extraordinary was Malith. His encyclopedic knowledge of tea history, bird songs, and local railway legends turned every vista into a living story. Impeccable boutique hotels and seamless private transfers throughout.",
    travelDate: "January 2026",
    isFeatured: 1,
    sortOrder: 2,
    isDeleted: 0,
  },
  {
    id: 3,
    name: "Hannah & Mark Weber",
    country: "Germany",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&q=80",
    tourSlug: "wild-south-safari",
    tourTitle: "Wild South Safari Escape",
    guideName: "Tharindu Bandara",
    rating: 5,
    title: "Two leopard sightings and the most ethical safari experience",
    content: "Tharindu's patience and deep respect for wildlife at Yala set this journey apart. While other jeeps chased rumours, he tracked tracks patiently, leading to an awe-inspiring leopard sighting in quiet savanna light. Finishing in Tangalle with ocean waves was pure bliss.",
    travelDate: "March 2026",
    isFeatured: 1,
    sortOrder: 3,
    isDeleted: 0,
  },
  {
    id: 4,
    name: "Marcus Sterling & Family",
    country: "United States",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80",
    tourSlug: "family-wildlife-week",
    tourTitle: "Family Wildlife Week",
    guideName: "Amaya Wickramasinghe",
    rating: 5,
    title: "Perfection for travelling with two young children",
    content: "Travelling with an 8 and 11-year-old can be challenging, but Amaya crafted an itinerary that fascinated the kids and completely relaxed the parents. Elephant watching in Udawalawe, private surf lessons in Galle, and zero stress. We cannot thank Serendib Journeys enough.",
    travelDate: "December 2025",
    isFeatured: 1,
    sortOrder: 4,
    isDeleted: 0,
  },
  {
    id: 5,
    name: "Evelyn & Julian Tanaka",
    country: "Singapore",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80",
    tourSlug: "galle-fort-coastal",
    tourTitle: "Galle Fort & Coastal Days",
    guideName: "Ishara Fernando",
    rating: 5,
    title: "Charming colonial history meets authentic coastal living",
    content: "Walking the ramparts of Galle Fort at twilight while Ishara shared stories of merchant fleets and ocean trades was spellbinding. Every restaurant recommendation was spot on, and our boutique heritage villa was peaceful heaven. A 10/10 trip.",
    travelDate: "January 2026",
    isFeatured: 0,
    sortOrder: 5,
    isDeleted: 0,
  },
  {
    id: 6,
    name: "Robert & Sophie Chen",
    country: "Canada",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&q=80",
    tourSlug: "island-grand-circuit",
    tourTitle: "Island Grand Circuit",
    guideName: "Dilshan Perera",
    rating: 5,
    title: "A photographer's paradise from misty peaks to golden shores",
    content: "Dilshan was not just our chauffeur-guide, he was an incredible photographic companion who knew exactly when and where the light would fall over Nine Arch Bridge and Sigiriya. The vehicle was spotless, air-conditioned, and stocked with chilled king coconuts every single afternoon.",
    travelDate: "November 2025",
    isFeatured: 0,
    sortOrder: 6,
    isDeleted: 0,
  },
];

/* ─── Travel Agent Portal Types & Mock Data ─── */
export type TravelAgent = {
  id: number;
  agentCode: string;
  name: string;
  agencyName: string;
  email: string;
  phone: string;
  tier: "Silver Partner" | "Gold Partner" | "Platinum Partner";
  commissionRate: number; // e.g. 12.0 (%)
  country: string;
  avatar: string;
  status: "Active" | "Pending";
};

export const defaultTravelAgents: TravelAgent[] = [
  {
    id: 1,
    agentCode: "AGT-701",
    name: "Sophia Fernando",
    agencyName: "Ceylon Heritage Travel",
    email: "sophia@ceylonheritagetravel.co.uk",
    phone: "+44 20 7946 0912",
    tier: "Gold Partner",
    commissionRate: 12.0,
    country: "United Kingdom",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80",
    status: "Active",
  },
  {
    id: 2,
    agentCode: "AGT-802",
    name: "James Sterling",
    agencyName: "Lanka Luxury Escapes",
    email: "james@lankaluxury.com",
    phone: "+1 415 555 2671",
    tier: "Platinum Partner",
    commissionRate: 15.0,
    country: "United States",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    status: "Active",
  },
  {
    id: 3,
    agentCode: "AGT-905",
    name: "Ananya Sen",
    agencyName: "Royal Palms Concierge",
    email: "ananya@royalpalmsjourneys.com",
    phone: "+65 6789 0123",
    tier: "Silver Partner",
    commissionRate: 10.0,
    country: "Singapore",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80",
    status: "Active",
  },
];

export type PotentialGuestItem = {
  id: number;
  reference: string;
  agentId: string;
  agentName: string;
  agencyName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCountry: string;
  travelersCount: number;
  adults: number;
  children: number;
  startDate: string;
  durationDays: number;
  packageSlug: string;
  packageTitle: string;
  packageCustomizations: Record<string, any>;
  accommodationTier: string;
  specialInterests: string[];
  potentialBudgetLimit: number;
  currency: string;
  budgetFlexibility: "Strict" | "Moderate" | "Flexible";
  estimatedCommission: number;
  status: "New Prospect" | "Proposal Sent" | "Under Review" | "Confirmed" | "On Hold" | "Lost";
  priority: "Low" | "Medium" | "High" | "VIP";
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export const defaultPotentialGuests: PotentialGuestItem[] = [
  {
    id: 1,
    reference: "SJ-AGT-1088",
    agentId: "AGT-701",
    agentName: "Sophia Fernando",
    agencyName: "Ceylon Heritage Travel",
    guestName: "Lord & Lady Harrington",
    guestEmail: "harrington@kensingtonestates.co.uk",
    guestPhone: "+44 7700 900881",
    guestCountry: "United Kingdom",
    travelersCount: 2,
    adults: 2,
    children: 0,
    startDate: "2026-11-12",
    durationDays: 9,
    packageSlug: "island-signature-journey",
    packageTitle: "The Island Signature Journey",
    packageCustomizations: {
      roomType: "Master Ocean Suite",
      vehicle: "Luxury Mercedes Sprinter Chauffeur",
      guideType: "Senior Naturalist & Historian",
    },
    accommodationTier: "Ultra-Luxury Boutique Villas",
    specialInterests: ["Wildlife", "Culture", "Scenic Rail"],
    potentialBudgetLimit: 6500,
    currency: "USD",
    budgetFlexibility: "Flexible",
    estimatedCommission: 780,
    status: "Proposal Sent",
    priority: "VIP",
    notes: "Interested in private scenic train carriage and private seaplane transfer option.",
    createdAt: "2026-09-10T10:30:00Z",
    updatedAt: "2026-09-14T14:20:00Z",
  },
  {
    id: 2,
    reference: "SJ-AGT-1075",
    agentId: "AGT-701",
    agentName: "Sophia Fernando",
    agencyName: "Ceylon Heritage Travel",
    guestName: "Dr. Matthew & Sarah Vance",
    guestEmail: "m.vance@vancemedical.com.au",
    guestPhone: "+61 400 987 654",
    guestCountry: "Australia",
    travelersCount: 4,
    adults: 2,
    children: 2,
    startDate: "2026-12-20",
    durationDays: 7,
    packageSlug: "family-wildlife-week",
    packageTitle: "Family Wildlife Week",
    packageCustomizations: {
      roomType: "Two Interconnected Bungalow Suites",
      childAges: [8, 11],
    },
    accommodationTier: "5-Star Heritage & Safari Lodges",
    specialInterests: ["Wildlife", "Beach", "Nature"],
    potentialBudgetLimit: 5200,
    currency: "USD",
    budgetFlexibility: "Moderate",
    estimatedCommission: 624,
    status: "Under Review",
    priority: "High",
    notes: "Kids love wildlife photography. Require verified gentle safari jeep driver.",
    createdAt: "2026-09-08T09:15:00Z",
    updatedAt: "2026-09-12T16:00:00Z",
  },
  {
    id: 3,
    reference: "SJ-AGT-1064",
    agentId: "AGT-701",
    agentName: "Sophia Fernando",
    agencyName: "Ceylon Heritage Travel",
    guestName: "Elena Rostova",
    guestEmail: "elena.rostova@genevawellness.ch",
    guestPhone: "+41 22 730 5900",
    guestCountry: "Switzerland",
    travelersCount: 1,
    adults: 1,
    children: 0,
    startDate: "2027-01-15",
    durationDays: 7,
    packageSlug: "ayurveda-reset-week",
    packageTitle: "Ayurveda Reset Week",
    packageCustomizations: {
      dietary: "Plant-based Ayurvedic regimen",
      practitioner: "Senior Ayurvedic Vaidya consultation",
    },
    accommodationTier: "Ultra-Luxury Wellness Sanctuary",
    specialInterests: ["Wellness", "Ayurveda", "Nature"],
    potentialBudgetLimit: 4000,
    currency: "USD",
    budgetFlexibility: "Strict",
    estimatedCommission: 480,
    status: "Confirmed",
    priority: "High",
    notes: "Doctor consultation prior to herbal treatments. Single luxury ocean villa.",
    createdAt: "2026-09-02T11:45:00Z",
    updatedAt: "2026-09-14T08:30:00Z",
  },
  {
    id: 4,
    reference: "SJ-AGT-1052",
    agentId: "AGT-701",
    agentName: "Sophia Fernando",
    agencyName: "Ceylon Heritage Travel",
    guestName: "Henrik & Astrid Lindholm",
    guestEmail: "henrik.lindholm@nordiccapital.se",
    guestPhone: "+46 8 123 4567",
    guestCountry: "Sweden",
    travelersCount: 2,
    adults: 2,
    children: 0,
    startDate: "2026-10-05",
    durationDays: 4,
    packageSlug: "tea-country-by-rail",
    packageTitle: "Tea Country by Rail",
    packageCustomizations: {
      hikingLevel: "Intermediate mountain trail",
    },
    accommodationTier: "Heritage Tea Bungalows",
    specialInterests: ["Nature", "Photography", "Hiking"],
    potentialBudgetLimit: 2800,
    currency: "USD",
    budgetFlexibility: "Moderate",
    estimatedCommission: 336,
    status: "New Prospect",
    priority: "Medium",
    notes: "Keen on vintage observation carriage seats and trekking through high elevation cloud-forest.",
    createdAt: "2026-09-13T14:10:00Z",
    updatedAt: "2026-09-13T14:10:00Z",
  },
  {
    id: 5,
    reference: "SJ-AGT-1041",
    agentId: "AGT-802",
    agentName: "James Sterling",
    agencyName: "Lanka Luxury Escapes",
    guestName: "Kenji & Mai Takahashi",
    guestEmail: "kenji.t@tokyodesign.jp",
    guestPhone: "+81 3 5555 0192",
    guestCountry: "Japan",
    travelersCount: 2,
    adults: 2,
    children: 0,
    startDate: "2026-11-28",
    durationDays: 5,
    packageSlug: "galle-fort-coastal",
    packageTitle: "Galle Fort & Coastal Days",
    packageCustomizations: {
      roomType: "Dutch Colonial Verandah Suite",
    },
    accommodationTier: "Boutique Heritage Villa",
    specialInterests: ["Culture", "Food", "Architecture"],
    potentialBudgetLimit: 3600,
    currency: "USD",
    budgetFlexibility: "Flexible",
    estimatedCommission: 540,
    status: "New Prospect",
    priority: "Medium",
    notes: "Architectural walking tours with local historian and culinary cooking class.",
    createdAt: "2026-09-14T07:20:00Z",
    updatedAt: "2026-09-14T07:20:00Z",
  },
];

