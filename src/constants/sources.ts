import type { NewsSource } from "@/types/news";

/**
 * The dashboard prioritizes wire services, mastheads, and official
 * government/agency sources over aggregator or clickbait sites.
 * `trusted: true` sources are boosted in ranking and are the only
 * ones surfaced when a user filters by "trusted sources only".
 */
export const TRUSTED_SOURCES: NewsSource[] = [
  { id: "reuters", name: "Reuters", trusted: true },
  { id: "ap", name: "Associated Press", trusted: true },
  { id: "bbc", name: "BBC News", trusted: true },
  { id: "the-hindu", name: "The Hindu", trusted: true },
  { id: "indian-express", name: "The Indian Express", trusted: true },
  { id: "business-standard", name: "Business Standard", trusted: true },
  { id: "mint", name: "Mint", trusted: true },
  { id: "ndtv", name: "NDTV", trusted: true },
  { id: "the-print", name: "The Print", trusted: true },
  { id: "economic-times", name: "The Economic Times", trusted: true },
  { id: "pib", name: "Press Information Bureau", trusted: true },
  { id: "isro", name: "ISRO", trusted: true },
  { id: "nasa", name: "NASA", trusted: true },
  { id: "espn-cricinfo", name: "ESPN Cricinfo", trusted: true },
  { id: "techcrunch", name: "TechCrunch", trusted: true },
  { id: "the-verge", name: "The Verge", trusted: true },
  { id: "ars-technica", name: "Ars Technica", trusted: true },
  { id: "mit-tech-review", name: "MIT Technology Review", trusted: true },
];

export const SOURCE_MAP: Record<string, NewsSource> = Object.fromEntries(
  TRUSTED_SOURCES.map((s) => [s.id, s]),
);
