import axios from "axios";

/** Shared axios instance used by every provider adapter in newsService. */
export const http = axios.create({
  timeout: 12000,
});

export class NewsServiceError extends Error {
  code:
    | "INVALID_KEY"
    | "RATE_LIMIT"
    | "TIMEOUT"
    | "NETWORK"
    | "EMPTY"
    | "MALFORMED"
    | "UNKNOWN";

  constructor(message: string, code: NewsServiceError["code"] = "UNKNOWN") {
    super(message);
    this.name = "NewsServiceError";
    this.code = code;
  }
}

export function toNewsServiceError(err: unknown): NewsServiceError {
  if (err instanceof NewsServiceError) return err;

  if (axios.isAxiosError(err)) {
    if (err.code === "ECONNABORTED") {
      return new NewsServiceError("The request timed out. Please try again.", "TIMEOUT");
    }
    if (!err.response) {
      return new NewsServiceError(
        "Network error — check your connection and try again.",
        "NETWORK",
      );
    }
    const status = err.response.status;
    if (status === 401 || status === 403) {
      return new NewsServiceError(
        "Invalid or missing API key for the selected provider.",
        "INVALID_KEY",
      );
    }
    if (status === 429) {
      return new NewsServiceError(
        "Rate limit reached for this provider. Try again shortly.",
        "RATE_LIMIT",
      );
    }
    return new NewsServiceError(
      `Provider responded with an error (${status}).`,
      "UNKNOWN",
    );
  }

  return new NewsServiceError("Something unexpected went wrong.", "UNKNOWN");
}
