import { type PostHog } from 'posthog-js';
import { AnalyticsProviderApi } from './types';

export const postHogShim = (
  posthog: PostHog | undefined
): AnalyticsProviderApi => {
  return {
    identify: (userId, traits) => posthog?.identify(userId, traits),
    track: (event, properties) => posthog?.capture(event, properties),
    page: () => posthog?.capture('$pageview'),
  };
};
