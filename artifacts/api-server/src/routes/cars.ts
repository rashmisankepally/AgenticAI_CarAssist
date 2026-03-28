import { Router, type IRouter } from "express";
import { MatchCarsBody, MatchCarsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

interface CarData {
  make: string;
  model: string;
  year: string;
  bodyStyle: string;
  fuelType: string;
  priceRange: string;
  priceMin: number;
  priceMax: number;
  passengers: number;
  primaryUse: string[];
  pros: string[];
  cons: string[];
  fuelEconomy?: string;
  description: string;
  tags: string[];
}

const carDatabase: CarData[] = [
  {
    make: "Toyota",
    model: "Camry",
    year: "2024",
    bodyStyle: "sedan",
    fuelType: "hybrid",
    priceRange: "$25,000–$36,000",
    priceMin: 25000,
    priceMax: 36000,
    passengers: 5,
    primaryUse: ["commuting", "family"],
    pros: ["Excellent reliability", "Great fuel economy", "Comfortable ride", "Strong resale value"],
    cons: ["Not particularly sporty", "Trunk could be larger", "Interior feels conservative"],
    fuelEconomy: "51 city / 53 hwy MPG",
    description: "The Toyota Camry Hybrid is the benchmark for dependable family sedans, combining exceptional fuel efficiency with long-term reliability.",
    tags: ["reliability", "fuel_economy", "safety"],
  },
  {
    make: "Honda",
    model: "CR-V",
    year: "2024",
    bodyStyle: "suv",
    fuelType: "hybrid",
    priceRange: "$30,000–$40,000",
    priceMin: 30000,
    priceMax: 40000,
    passengers: 5,
    primaryUse: ["commuting", "family"],
    pros: ["Spacious interior", "Excellent fuel economy", "Versatile cargo space", "Great reliability"],
    cons: ["Somewhat bland styling", "No third-row option", "Road noise at highway speeds"],
    fuelEconomy: "40 city / 34 hwy MPG",
    description: "The Honda CR-V Hybrid delivers the perfect balance of practicality, efficiency, and reliability for active families and daily commuters.",
    tags: ["reliability", "fuel_economy", "cargo_space", "safety"],
  },
  {
    make: "Tesla",
    model: "Model 3",
    year: "2024",
    bodyStyle: "sedan",
    fuelType: "electric",
    priceRange: "$38,000–$55,000",
    priceMin: 38000,
    priceMax: 55000,
    passengers: 5,
    primaryUse: ["commuting", "performance"],
    pros: ["Zero emissions", "Cutting-edge tech", "Low running costs", "Impressive acceleration"],
    cons: ["Range anxiety on long trips", "Charging infrastructure varies", "Premium price"],
    fuelEconomy: "358 mi range",
    description: "The Tesla Model 3 redefines what a sedan can be, offering exhilarating performance and futuristic technology with zero tailpipe emissions.",
    tags: ["performance", "fuel_economy", "luxury"],
  },
  {
    make: "Ford",
    model: "F-150",
    year: "2024",
    bodyStyle: "truck",
    fuelType: "hybrid",
    priceRange: "$36,000–$70,000",
    priceMin: 36000,
    priceMax: 70000,
    passengers: 5,
    primaryUse: ["hauling", "off_road", "commuting"],
    pros: ["Best-in-class towing", "Hybrid fuel savings", "Onboard power generator", "Massive payload"],
    cons: ["Large footprint in city", "Higher fuel costs than cars", "Pricey fully loaded"],
    fuelEconomy: "24 city / 24 hwy MPG",
    description: "America's best-selling truck for decades, the F-150 PowerBoost Hybrid offers serious work capability with modern fuel efficiency.",
    tags: ["cargo_space", "reliability", "performance"],
  },
  {
    make: "Subaru",
    model: "Outback",
    year: "2024",
    bodyStyle: "suv",
    fuelType: "gasoline",
    priceRange: "$28,000–$40,000",
    priceMin: 28000,
    priceMax: 40000,
    passengers: 5,
    primaryUse: ["off_road", "commuting", "family"],
    pros: ["Standard AWD", "Excellent safety ratings", "Great ground clearance", "Reliable"],
    cons: ["CVT can feel sluggish", "Not the sportiest option", "Lower towing than trucks"],
    fuelEconomy: "26 city / 33 hwy MPG",
    description: "The Subaru Outback is built for adventure with standard all-wheel drive, high ground clearance, and outstanding safety features.",
    tags: ["safety", "reliability", "cargo_space"],
  },
  {
    make: "BMW",
    model: "3 Series",
    year: "2024",
    bodyStyle: "sedan",
    fuelType: "gasoline",
    priceRange: "$43,000–$60,000",
    priceMin: 43000,
    priceMax: 60000,
    passengers: 5,
    primaryUse: ["commuting", "performance"],
    pros: ["Thrilling to drive", "Premium interior", "Cutting-edge tech", "Iconic brand"],
    cons: ["Expensive maintenance", "Firm ride", "Some tech feels complex"],
    fuelEconomy: "26 city / 36 hwy MPG",
    description: "The BMW 3 Series is the quintessential sports sedan, delivering driver-focused performance paired with genuine luxury.",
    tags: ["performance", "luxury"],
  },
  {
    make: "Chrysler",
    model: "Pacifica",
    year: "2024",
    bodyStyle: "minivan",
    fuelType: "hybrid",
    priceRange: "$35,000–$55,000",
    priceMin: 35000,
    priceMax: 55000,
    passengers: 7,
    primaryUse: ["family"],
    pros: ["Stow 'N Go seating", "Plug-in hybrid option", "Tons of family features", "Smooth ride"],
    cons: ["Minivan stigma", "Hybrid system complexity", "Lower resale than SUVs"],
    fuelEconomy: "82 MPGe (plug-in)",
    description: "The Chrysler Pacifica Hybrid is the smartest family hauler available, offering plug-in efficiency, versatile seating, and thoughtful family amenities.",
    tags: ["cargo_space", "fuel_economy", "safety"],
  },
  {
    make: "Toyota",
    model: "Tacoma",
    year: "2024",
    bodyStyle: "truck",
    fuelType: "hybrid",
    priceRange: "$29,000–$52,000",
    priceMin: 29000,
    priceMax: 52000,
    passengers: 5,
    primaryUse: ["off_road", "hauling", "commuting"],
    pros: ["Top resale value", "Off-road capability", "Legendary reliability", "Hybrid option"],
    cons: ["Rough ride on highway", "Limited cab space", "Smaller payload than full-size"],
    fuelEconomy: "20 city / 23 hwy MPG",
    description: "The Toyota Tacoma is the gold standard for midsize trucks, offering legendary reliability and off-road prowess that holds its value remarkably well.",
    tags: ["reliability", "cargo_space"],
  },
  {
    make: "Tesla",
    model: "Model Y",
    year: "2024",
    bodyStyle: "suv",
    fuelType: "electric",
    priceRange: "$43,000–$58,000",
    priceMin: 43000,
    priceMax: 58000,
    passengers: 7,
    primaryUse: ["family", "commuting"],
    pros: ["Best-selling EV", "Spacious interior", "Optional 7-seat", "Long range"],
    cons: ["Build quality inconsistencies", "Stark interior design", "Charging network dependency"],
    fuelEconomy: "330 mi range",
    description: "The Tesla Model Y is America's best-selling vehicle, combining electric efficiency with family-friendly space and optional third-row seating.",
    tags: ["fuel_economy", "performance", "cargo_space"],
  },
  {
    make: "Honda",
    model: "Civic",
    year: "2024",
    bodyStyle: "hatchback",
    fuelType: "gasoline",
    priceRange: "$24,000–$33,000",
    priceMin: 24000,
    priceMax: 33000,
    passengers: 5,
    primaryUse: ["commuting"],
    pros: ["Affordable", "Sporty handling", "Great fuel economy", "Strong reliability"],
    cons: ["Smaller than crossovers", "Basic standard features", "Road noise"],
    fuelEconomy: "31 city / 38 hwy MPG",
    description: "The Honda Civic Hatchback is the practical choice for budget-minded commuters who still want a fun, sporty driving experience.",
    tags: ["fuel_economy", "reliability"],
  },
  {
    make: "Jeep",
    model: "Wrangler",
    year: "2024",
    bodyStyle: "suv",
    fuelType: "hybrid",
    priceRange: "$32,000–$60,000",
    priceMin: 32000,
    priceMax: 60000,
    passengers: 4,
    primaryUse: ["off_road"],
    pros: ["Unmatched off-road capability", "Removable doors/roof", "Iconic styling", "4xe hybrid option"],
    cons: ["Poor fuel economy", "Noisy at highway speed", "Not for long commutes"],
    fuelEconomy: "49 MPGe (4xe)",
    description: "The Jeep Wrangler 4xe is the ultimate off-road icon, now with plug-in hybrid power for trails and city driving alike.",
    tags: ["performance"],
  },
  {
    make: "Mercedes-Benz",
    model: "E-Class",
    year: "2024",
    bodyStyle: "sedan",
    fuelType: "gasoline",
    priceRange: "$58,000–$80,000",
    priceMin: 58000,
    priceMax: 80000,
    passengers: 5,
    primaryUse: ["commuting", "performance"],
    pros: ["Ultra-premium interior", "Superb ride quality", "Advanced driver assistance", "Prestigious brand"],
    cons: ["Very expensive", "Complex tech can distract", "High ownership costs"],
    fuelEconomy: "22 city / 31 hwy MPG",
    description: "The Mercedes-Benz E-Class is the pinnacle of executive sedans, wrapping you in unparalleled luxury with cutting-edge safety technology.",
    tags: ["luxury", "safety", "performance"],
  },
];

function budgetToRange(budget: string): { min: number; max: number } {
  const map: Record<string, { min: number; max: number }> = {
    under_20k: { min: 0, max: 20000 },
    "20k_40k": { min: 20000, max: 40000 },
    "40k_60k": { min: 40000, max: 60000 },
    over_60k: { min: 60000, max: Infinity },
  };
  return map[budget] ?? { min: 0, max: Infinity };
}

function scoreMatch(car: CarData, prefs: typeof MatchCarsBody._type): number {
  let score = 0;
  const budgetRange = budgetToRange(prefs.budget);

  if (car.priceMin <= budgetRange.max && car.priceMax >= budgetRange.min) {
    score += 30;
    if (car.priceMin >= budgetRange.min && car.priceMax <= budgetRange.max) {
      score += 10;
    }
  } else {
    return 0;
  }

  if (car.bodyStyle === prefs.bodyStyle) score += 25;

  if (car.fuelType === prefs.fuelType) {
    score += 20;
  } else if (
    (prefs.fuelType === "hybrid" && car.fuelType === "gasoline") ||
    (prefs.fuelType === "gasoline" && car.fuelType === "hybrid")
  ) {
    score += 8;
  }

  if (car.primaryUse.includes(prefs.primaryUse)) score += 15;

  const passengerNeed = prefs.passengers
    ? parseInt(prefs.passengers === "7_plus" ? "7" : prefs.passengers)
    : 4;
  if (car.passengers >= passengerNeed) score += 10;
  else if (car.passengers >= passengerNeed - 1) score += 5;

  const priorities = prefs.priorities ?? [];
  for (const priority of priorities) {
    if (car.tags.includes(priority)) score += 5;
  }

  return Math.min(score, 100);
}

router.post("/cars/match", (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = MatchCarsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid preferences" });
    return;
  }

  const prefs = parsed.data;
  const scored = carDatabase
    .map((car) => ({ car, score: scoreMatch(car, prefs) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const matches = scored.map(({ car, score }) => ({
    make: car.make,
    model: car.model,
    year: car.year,
    matchScore: score,
    priceRange: car.priceRange,
    description: car.description,
    pros: car.pros,
    cons: car.cons,
    fuelEconomy: car.fuelEconomy,
    bodyStyle: car.bodyStyle,
    fuelType: car.fuelType,
  }));

  const topCar = matches[0];
  const summary = topCar
    ? `Based on your preferences, we found ${matches.length} great match${matches.length === 1 ? "" : "es"}. Your top pick is the ${topCar.year} ${topCar.make} ${topCar.model} with a ${topCar.matchScore}% match score — a perfect fit for your needs and budget.`
    : "We couldn't find a perfect match for your exact criteria. Try adjusting your budget or body style for more results.";

  const response = MatchCarsResponse.parse({ matches, summary });
  res.json(response);
});

export default router;
