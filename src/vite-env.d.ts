/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NEWS_PROVIDER: string;
  readonly VITE_NEWSAPI_KEY: string;
  readonly VITE_GNEWS_KEY: string;
  readonly VITE_NEWSDATA_KEY: string;
  readonly VITE_MEDIASTACK_KEY: string;
  readonly VITE_DEFAULT_REFRESH_INTERVAL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
