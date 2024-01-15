/// <reference types="vite/client" />

// Define .env variables to be available for typechecking.
// Prefix them with `VITE_`, otherwise they are not imported.
interface ImportMetaEnv {
  readonly VITE_MAX_CREDITS_PRO: string;
  readonly VITE_MAX_CREDITS_FREE: string;
  readonly VITE_INTERCOM_APP_ID: string;
  readonly VITE_INTERCOM_API_BASE: string;
  readonly VITE_STRIPE_CUSTOMER_PORTAL_LINK: string;
  readonly VITE_STRIPE_PAYMENT_LINK: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
