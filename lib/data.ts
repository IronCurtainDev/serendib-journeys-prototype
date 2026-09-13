export const images = {
  sigiriya:
    "https://images.unsplash.com/photo-1612862862126-865765df2ded?fm=jpg&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8c3JpbGFua2F8ZW58MHx8MHx8fDA%3D&ixlib=rb-4.1.0&q=85&w=2200",
  train:
    "https://images.unsplash.com/photo-1704797389166-c7dac99fc633?auto=format&fit=crop&q=85&w=1800",
  safari:
    "https://cdn.getyourguide.com/img/tour/9da53e394098c239de4455287e38cce94b841682e56a1279d683562dededb7c2.jpg/148.jpg",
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
    image: images.sigiriya,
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
    image: images.safari,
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
    image: images.sigiriya,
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
    image: images.train,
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
    image: images.safari,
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
    image: images.sigiriya,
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
    image: images.train,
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
    image: images.safari,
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
    image: images.sigiriya,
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
    image: images.safari,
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
    image: images.train,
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
    image: images.sigiriya,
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
    image: images.safari,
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
    image: images.safari,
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
    image: images.safari,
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
    image: images.safari,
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
    image: images.safari,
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
    image: images.train,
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
    image: images.train,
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
    image: images.train,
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
    image: images.train,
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
    image: images.train,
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
    image: images.train,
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
    image: images.sigiriya,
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
    image: images.sigiriya,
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
  const key = love.toLowerCase();
  const haystack = `${tour.style} ${tour.eyebrow} ${tour.title} ${tour.blurb} ${tour.destination}`.toLowerCase();
  let score = 0;

  if (tour.style.toLowerCase() === key) score += 40;

  const synonyms = INTEREST_SYNONYMS[key] ?? [key];
  for (const term of synonyms) {
    if (haystack.includes(term)) score += 16;
  }

  return score;
}

/** Score and return tours that fit planner answers (duration first, then interests). */
export function matchTours(opts: {
  days: DurationBucket;
  party: string;
  loves: string[];
  limit?: number;
}): Tour[] {
  const limit = opts.limit ?? 3;
  const lovesLower = opts.loves.map((l) => l.toLowerCase());
  const partyLower = opts.party.toLowerCase();

  const inBucket = tours.filter((t) => tourMatchesDuration(t, opts.days));
  const usingFallback = inBucket.length === 0;
  // Strict in-bucket when any tours exist; only fall back for empty buckets (e.g. legacy).
  const pool = usingFallback
    ? [...tours].sort((a, b) => b.duration - a.duration)
    : inBucket;

  const scored = pool
    .map((tour) => {
      let score = tour.rating * 8;

      for (const love of lovesLower) {
        score += interestScore(tour, love);
      }

      if (partyLower === "family") {
        const hay = `${tour.title} ${tour.blurb} ${tour.eyebrow}`.toLowerCase();
        if (hay.includes("family") || hay.includes("child")) score += 20;
      }
      if (partyLower === "solo" || partyLower === "friends") {
        if (tour.group.toLowerCase().includes("small")) score += 8;
      }
      if (partyLower === "couple" && tour.group === "Private") score += 6;

      if (tour.badge === "Weekend" && !usingFallback) score += 10;
      if (usingFallback) score += tour.duration * 10;

      return { tour, score };
    })
    .sort((a, b) => b.score - a.score);

  // Never pad with out-of-bucket tours when the bucket has results.
  return scored.slice(0, Math.min(limit, scored.length)).map((s) => s.tour);
}

/** Other suitable packages for a tour's configuration (style first, then duration/rating). */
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
  { name: "Ella", copy: "Tea hills, waterfalls and mountain trails", image: images.train, count: "12 journeys" },
  { name: "Sigiriya", copy: "Ancient kingdoms and forest horizons", image: images.sigiriya, count: "9 journeys" },
  { name: "Yala", copy: "Wild encounters in the dry zone", image: images.safari, count: "7 journeys" },
  { name: "Galle", copy: "Ramparts, lanes and Indian Ocean light", image: images.sigiriya, count: "8 journeys" },
  { name: "Kandy", copy: "Temple city and highland gateway", image: images.train, count: "10 journeys" },
  { name: "Mirissa", copy: "Bay mornings and slow coastal evenings", image: images.safari, count: "6 journeys" },
  { name: "Wilpattu", copy: "Quiet lakes and classic safari country", image: images.safari, count: "5 journeys" },
  { name: "Arugam Bay", copy: "East-coast surf and lagoon villages", image: images.train, count: "4 journeys" },
  { name: "Colombo", copy: "Markets, kitchens and city stories", image: images.sigiriya, count: "5 journeys" },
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
