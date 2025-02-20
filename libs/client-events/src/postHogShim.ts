import { type PostHog } from 'posthog-js';
import { AnalyticsProviderApi } from './types';

export const postHogShim = (
  posthog: PostHog | undefined
): AnalyticsProviderApi => {
  return {
    identify: (userId, traits) => posthog?.identify(userId, traits),
    track: (event) => posthog?.capture(event.action, event.props),
    page: () => posthog?.capture('$pageview'),
  };
};
