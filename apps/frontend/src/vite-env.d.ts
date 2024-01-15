/// <reference types="vite/client" />

// Define .env variables to be available for typechecking.
// Prefix them with `VITE_`, otherwise they are not imported.
interface ImportMetaEnv {
  readonly VITE_MAX_CREDITS_PRO: string;
  readonly VITE_MAX_CREDITS_FREE: string;
  readonly VITE_INTERCOM_APP_ID: string;
  readonly VITE_INTERCOM_API_BASE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
