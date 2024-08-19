// these are the values that are good for the development sandbox
// there are no important secrets here, so you can relax.
// we need this to be JS because of our build script, which injects default
// values into the build targets.
const defaultEnvValues = {
  APP_ROOT_PATH: '/',
  AWS_REGION: 'eu-west-2',

  DECI_FROM_EMAIL_ADDRESS: 'Decipad<info@decipad.com>',
  DECI_APP_URL_BASE: 'http://localhost:3000',
  DECI_PORT: '3000',

  DECI_S3_ENDPOINT: 'localhost:4568',
  DECI_S3_ACCESS_KEY_ID: 'S3RVER',
  DECI_S3_SECRET_ACCESS_KEY: 'S3RVER',
  DECI_S3_PADS_BUCKET: 'pads',
  DECI_S3_PAD_BACKUPS_BUCKET: 'padBackups',
  DECI_S3_ATTACHMENTS_BUCKET: 'attachments',
  DECI_S3_THIRD_PARTIES_BUCKET: 'decipad-staging-third-parties',

  DECI_S3_EXTERNAL_DATA_SNAPSHOT_BUCKET: 'external-data-snapshot-bucket',

  DECI_INVITE_EXPIRATION_SECONDS: '604800',

  DECI_KEY_VALIDATION_EXPIRATION_SECONDS: '2592000',

  DECI_MAX_ATTACHMENT_SIZE: '10000000',

  DECI_MAX_ATTACHMENT_UPLOAD_TOKEN_EXPIRATION_SECONDS: '300',
  DECI_MAX_ATTACHMENT_DOWNLOAD_TOKEN_EXPIRATION_SECONDS: '300',

  // Third-party auth:
  DECI_DEFAULT_TOKEN_EXPIRATION_SECONDS: (365 * 60 * 60 * 24).toString(), // one year,
  GITHUB_CLIENT_ID: '724d4d510a5e7301d70d',
  GITHUB_CLIENT_SECRET: '288ea1dc0c15a556524042cf2691f54faf393c69',
  DECI_GOOGLESHEETS_API_KEY: 'AIzaSyAUUz2i17q5GS-RucohCV0H2rhn63QciIY',
  DECI_GOOGLESHEETS_CLIENT_ID:
    '549815184000-f5fot2gqf2v0215i5jai3p4arcmujlj1.apps.googleusercontent.com',
  DECI_GOOGLESHEETS_CLIENT_SECRET: 'HLOZB7KuJlaQHF2GE1Tmnmov',

  JWT_MAX_AGE: '2592000', // 1 month (30 * 24 * 60 * 60)
  JWT_SECRET: 'catwalklrjqwr92309endasjkdn023eqhjdskajhaskj',

  OPENAI_API_KEY: 'ask the dev team',
  GIPHY_API_KEY: 'ask the dev team',
  UNSPLASH_API_KEY: 'ask the dev team',
  REPLICATE_API_KEY: 'ask the dev team',

  NEXTAUTH_URL: 'http://localhost:3000/api/auth',

  SENTRY_DSN: '',

  DISCORD_PUBLIC_KEY: 'LjZeWHYTwsps07NJfu1J',
  DISCORD_APP_ID: 'discord app id',

  VITE_ANALYTICS_WRITE_KEY: '',
  VITE_GOOGLE_ANALYTICS_ID: '',

  // Tests-related
  DECI_TEST_USER_SECRET: '8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI',

  INTERCOM_SECRET_ID: '',

  // Stripe
  STRIPE_WEBHOOK_SECRET: 'whsec_5OFckdB3UAvB6IzPG3FRZ9693S46b5SE',
  STRIPE_API_KEY:
    'pk_test_51J3IJaB0kCiHMJmLLVOuP3EvQydQUapNq7cUlEJs7WxIuv6AOFix7iz7urY9vJu8mQR0q6D9KIRb5zbf9184ykzJ00w67LiHvu',
  STRIPE_SECRET_KEY:
    'sk_test_51J3IJaB0kCiHMJmL1UViJeQBjwEvCoDKBEtN2xLyCpjEKB6s6FF3PGcwNC4G5xCZSCtqbOgneM9vORbwrrRh29t200ySTx8I57',
  STRIPE_EXTRA_CREDITS_PRODUCT_ID: 'prod_PBHKc0MuyDLPro',
  STRIPE_SUBSCRIPTIONS_PRODUCT_ID: 'prod_O4FJUMlNRyvMtC',
  VITE_STRIPE_CUSTOMER_PORTAL_LINK:
    'https://billing.stripe.com/p/login/test_3cseXB8O17p9eMo000',

  // Notion
  NOTION_CLIENT_ID: 'use .env',
  NOTION_CLIENT_SECRET: 'use .env',

  // HubSpot
  HUBSPOT_APP_ID: 'ask the dev team',
  HUBSPOT_CLIENT_ID: 'ask the dev team',
  HUBSPOT_CLIENT_SECRET: 'ask the dev team',
  HUBSPOT_AUTH_SCOPE:
    'crm.schemas.companies.write crm.schemas.quotes.read crm.schemas.contacts.write crm.objects.line_items.read crm.objects.carts.write crm.schemas.deals.read crm.objects.line_items.write crm.objects.carts.read crm.schemas.deals.write crm.schemas.line_items.read crm.pipelines.orders.write crm.dealsplits.read_write crm.pipelines.orders.read crm.objects.subscriptions.read crm.schemas.orders.write crm.import crm.schemas.subscriptions.read crm.schemas.orders.read crm.schemas.commercepayments.read crm.objects.orders.write oauth crm.objects.owners.read crm.objects.commercepayments.read crm.objects.orders.read crm.objects.invoices.read crm.schemas.invoices.read crm.objects.leads.read crm.objects.leads.write crm.export crm.objects.users.read crm.objects.partner-clients.read crm.objects.contacts.write crm.objects.users.write crm.objects.partner-clients.write crm.objects.marketing_events.read crm.objects.marketing_events.write crm.schemas.custom.read crm.objects.custom.read crm.objects.feedback_submissions.read crm.objects.custom.write crm.objects.companies.write crm.lists.write crm.objects.goals.read crm.objects.companies.read crm.lists.read crm.objects.deals.read crm.schemas.contacts.read crm.objects.deals.write crm.objects.quotes.write crm.schemas.carts.write crm.objects.contacts.read crm.schemas.companies.read crm.objects.quotes.read crm.schemas.carts.read',

  // Internal AI feedback
  DISCORD_FEEDBACK_CHANNEL_TOKEN:
    'yXCJ-bynx_eDGO4LJL6JkL21NdGvkyyp_dA8o12ctGFiMd4o0r35YOpFAUlBafgnUinV',
  DISCORD_FEEDBACK_CHANNEL_ID: '1165939666629959680',
  DECI_MAX_QUERIES_FREE: '10',
  DECI_MAX_QUERIES_PRO: '500',
  DECI_MAX_CREDITS_FREE: '50',
  DECI_MAX_CREDITS_PRO: '500',
  DECI_TOKENS_TO_CREDITS: '2000',
  DECI_MAX_COLLAB_READERS_FREE_PLAN: '3',
  WORKSPACE_FREE_PLAN: 'free',
  WORKSPACE_PRO_PLAN: 'pro',
  WORKSPACE_FREE_PLAN_NAME: 'Free',
  OPENAI_DECIPAD_GPT_BEARER_KEY: '',
  MAILERSEND_API_KEY: '',
};

export type SupportedEnvKey = keyof typeof defaultEnvValues;
export function defaultEnv(key: SupportedEnvKey): string {
  return defaultEnvValues[key];
}
