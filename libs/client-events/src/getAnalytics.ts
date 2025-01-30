/* eslint-disable no-console */
import { env } from '@decipad/client-env';
import { AnalyticsBrowser as SegmentAnalytics } from '@segment/analytics-next';
import PostHog from 'posthog-js';
import { isServerSideRendering } from '@decipad/support';
import { getSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import * as Sentry from '@sentry/react';
import { AnalyticsProviderApi } from './types';
import { postHogShim } from './postHogShim';

let globalAnalytics: AnalyticsProviderApi | undefined;

const isTesting = !!(
  process.env.JEST_WORKER_ID ?? process.env.VITEST_WORKER_ID
);

export const getAnalytics = async (): Promise<
  AnalyticsProviderApi | undefined
> => {
  if (isTesting) {
    return undefined;
  }
  if (globalAnalytics) {
    return globalAnalytics;
  }
  if (isServerSideRendering()) {
    return undefined;
  }
  const session = await getSession();
  if (!session || !session.user) {
    console.log('NOT LOGGED IN');
    return undefined;
  }
  const segmentWriteKey = env.VITE_ANALYTICS_WRITE_KEY;
  if (segmentWriteKey) {
    try {
      globalAnalytics = (
        await SegmentAnalytics.load({ writeKey: segmentWriteKey })
      )?.[0];
      const userId = (session.user as { id: string }).id;
      console.debug('analytics: identifying user with id', userId);
      globalAnalytics.identify(userId, {
        email: session.user.email ?? '',
      });
      Sentry.setUser({
        id: userId,
        email: session.user.email ?? undefined,
      });
    } catch (err) {
      console.error('Error loading analytics', err);
      return undefined;
    }
  }

  const posthogWriteKey = env.VITE_POSTHOG_API_KEY;
  if (posthogWriteKey) {
    globalAnalytics = postHogShim(
      PostHog.init(posthogWriteKey, {
        api_host: 'https://eu.i.posthog.com',
        person_profiles: 'identified_only', // or 'always' to create profiles for anonymous users as well
      })
    );
  }

  return globalAnalytics;
};

export const useGAPageTracking = () => {
  const location = useLocation();

  useEffect(() => {
    (async () => {
      if (!isTesting && env.VITE_GOOGLE_ANALYTICS_ID) {
        const ReactGA = await import('react-ga');
        ReactGA.initialize(env.VITE_GOOGLE_ANALYTICS_ID);
        ReactGA.pageview(window.location.pathname + window.location.search);
      }
    })();
  }, [location]);
};
