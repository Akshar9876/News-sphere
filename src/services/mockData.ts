import type { CategoryId, NewsArticle } from "@/types/news";
import { CATEGORIES } from "@/constants/categories";
import { TRUSTED_SOURCES } from "@/constants/sources";
import { estimateReadingTime, slugify } from "@/utils/format";

const AUTHORS = [
  "Ananya Sharma",
  "Rohan Mehta",
  "Priya Nair",
  "Arjun Verma",
  "Sana Khan",
  "Vikram Iyer",
  "Kavya Reddy",
  "Imran Ali",
  "Neha Kapoor",
  "Aditya Rao",
];

const COUNTRIES = ["India", "USA", "UK", "China", "UAE", "Global"];

/** Deterministic pseudo-random generator so mock data is stable per session. */
function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

const HEADLINE_TEMPLATES: Record<CategoryId, string[]> = {
  "indian-politics": [
    "Parliament passes key bill after marathon debate session",
    "Opposition parties unite ahead of upcoming state elections",
    "Cabinet reshuffle signals shift in policy priorities",
    "Election Commission announces poll schedule for three states",
    "Ruling coalition faces confidence vote over budget dispute",
  ],
  "government-schemes": [
    "New housing scheme aims to cover two million rural families",
    "Direct benefit transfer expansion reaches record enrollment",
    "Skill development mission launches in 200 additional districts",
    "Healthcare coverage scheme adds outpatient benefits nationwide",
    "Digital identity rollout completes final rural coverage phase",
  ],
  geopolitics: [
    "Regional leaders meet to ease border tensions after months of talks",
    "Trade delegation signs framework agreement on critical minerals",
    "UN Security Council debates response to escalating conflict",
    "Diplomatic channel reopens after year-long stand-off",
    "Sanctions regime tightened following latest violations report",
  ],
  sports: [
    "Test series levelled after dramatic final-session collapse",
    "National football team qualifies for continental championship",
    "Young paddler stuns top seed in straight games upset",
    "Board confirms new domestic tournament format for next season",
    "Star all-rounder ruled out with hamstring injury before series",
  ],
  technology: [
    "Startup unveils on-device AI model tuned for regional languages",
    "Chipmaker announces new fabrication plant investment",
    "Regulator proposes fresh guidelines for data protection compliance",
    "Cloud provider opens new availability zone to cut latency",
    "Open-source project crosses major contributor milestone",
  ],
  business: [
    "Benchmark index climbs on strong quarterly earnings season",
    "Central bank holds rates steady, flags inflation risks ahead",
    "Manufacturing PMI hits an eight-month high on export orders",
    "Conglomerate announces major renewable energy investment",
    "Rupee steadies against dollar after volatile trading week",
  ],
  science: [
    "Researchers identify new marker linked to early diagnosis",
    "Study maps previously unknown deep-sea ecosystem",
    "Lab-grown tissue breakthrough moves closer to clinical trials",
    "Climate model refines monsoon prediction accuracy",
    "Physicists observe rare particle interaction in collider data",
  ],
  entertainment: [
    "Period drama tops opening weekend box office collections",
    "Streaming platform greenlights second season of hit series",
    "Veteran composer to score upcoming festival-circuit film",
    "Music festival lineup announced with record international acts",
    "Award-season buzz builds around indie festival breakout",
  ],
  health: [
    "Health ministry expands vaccination drive to remote districts",
    "Study links air quality improvements to fewer hospital visits",
    "New guidelines issued for antibiotic prescription practices",
    "Mental health helpline reports record call volumes this quarter",
    "Nutrition program shows early gains in child growth metrics",
  ],
  education: [
    "Board exam results to be declared ahead of schedule this year",
    "Universities adopt revised curriculum under new education policy",
    "Scholarship scheme expands eligibility for first-generation learners",
    "Entrance exam registration numbers hit an all-time high",
    "Skill-linked degree programs launched at leading institutes",
  ],
  space: [
    "ISRO confirms launch window for next lunar sample mission",
    "NASA telescope captures rare image of forming star system",
    "Private space firm completes successful reusable booster landing",
    "New satellite constellation to improve rural broadband access",
    "Astronomers detect signal from distant exoplanet atmosphere",
  ],
  miscellaneous: [
    "Heritage restoration project completes ahead of anniversary",
    "City unveils new public transit corridor after years of delay",
    "Volunteers complete record coastal clean-up over the weekend",
    "Weather bureau forecasts an above-average monsoon this season",
    "Community-led library initiative expands to 50 new villages",
  ],
};

const SUMMARY_FRAGMENTS = [
  "Officials say the move reflects months of consultation with stakeholders.",
  "Analysts caution the full impact will only be clear in coming weeks.",
  "The development follows sustained pressure from advocacy groups.",
  "Early reactions have been largely positive, though questions remain.",
  "The announcement was made during a press briefing earlier today.",
  "Experts have called the decision a significant, if overdue, step.",
  "Local authorities are expected to release further details shortly.",
  "The story is developing and will be updated as more facts emerge.",
];

function pick<T>(arr: T[], rnd: () => number): T {
  return arr[Math.floor(rnd() * arr.length)];
}

function buildImage(category: CategoryId, seed: number): string {
  return `https://picsum.photos/seed/newssphere-${category}-${seed}/800/500`;
}

let idCounter = 0;

function makeArticle(category: CategoryId, index: number, rnd: () => number): NewsArticle {
  const templates = HEADLINE_TEMPLATES[category];
  const title = templates[index % templates.length];
  const source = pick(TRUSTED_SOURCES, rnd);
  const summary = `${pick(SUMMARY_FRAGMENTS, rnd)} ${pick(SUMMARY_FRAGMENTS, rnd)}`;
  const hoursAgo = Math.floor(rnd() * 96);
  const publishedAt = new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
  const content = `${summary} ${pick(SUMMARY_FRAGMENTS, rnd)} ${pick(
    SUMMARY_FRAGMENTS,
    rnd,
  )} This report will be updated as the situation develops, with wire contributions from ${source.name}.`;

  idCounter += 1;

  return {
    id: `${slugify(category)}-${idCounter}-${slugify(title).slice(0, 24)}`,
    title,
    summary,
    content,
    url: `https://example.com/news/${slugify(category)}/${idCounter}`,
    imageUrl: buildImage(category, idCounter),
    source,
    author: rnd() > 0.15 ? pick(AUTHORS, rnd) : null,
    publishedAt,
    category,
    country: pick(COUNTRIES, rnd),
    readingTimeMinutes: estimateReadingTime(content),
    trending: rnd() > 0.78,
  };
}

/** Generates a stable set of mock articles for a category. */
export function generateMockArticles(category: CategoryId, count = 24): NewsArticle[] {
  const rnd = seededRandom(category.length * 97 + count);
  const templates = HEADLINE_TEMPLATES[category];
  const articles: NewsArticle[] = [];
  for (let i = 0; i < count; i += 1) {
    articles.push(makeArticle(category, i % templates.length, rnd));
  }
  return articles.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function generateAllMockArticles(): NewsArticle[] {
  return CATEGORIES.flatMap((c) => generateMockArticles(c.id, 18));
}
