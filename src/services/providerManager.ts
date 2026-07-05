import type { NewsProviderId } from "@/types/news";

type LiveProvider =
  | "newsdata"
  | "gnews"
  | "newsapi"
  | "mediastack";

const ORDER: LiveProvider[] = [
  "newsdata",
  "gnews",
  "newsapi",
  "mediastack",
];

const COOLDOWN = 30 * 60 * 1000;

const failures = new Map<LiveProvider, number>();

export function getHealthyProviders(): LiveProvider[] {
  const now = Date.now();

  return ORDER.filter((provider) => {
    const failed = failures.get(provider);

    if (!failed) return true;

    return now - failed > COOLDOWN;
  });
}

export function markProviderFailed(provider: LiveProvider) {
  failures.set(provider, Date.now());
}

export function markProviderHealthy(provider: LiveProvider) {
  failures.delete(provider);
}