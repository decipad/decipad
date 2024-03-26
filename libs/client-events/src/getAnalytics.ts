/* eslint-disable no-console */
import { AnalyticsBrowser } from '@segment/analytics-next';
import { isServerSideRendering } from '@decipad/support';
import { getSession } from 'next-auth/react';

let globalAnalytics: AnalyticsBrowser;

export const getAnalytics = async (): Promise<AnalyticsBrowser> => {
  if (globalAnalytics) {
    return globalAnalytics;
  }
  if (isServerSideRendering()) {
    throw new Error('Cannot get analytics on the server');
  }
  const loggedIn = (await getSession()) !== null;
  if (!loggedIn) {
    throw new Error('Cannot get analytics for logged out user');
  }
  const writeKey = process.env.VITE_ANALYTICS_WRITE_KEY;
  if (writeKey) {
    try {
      globalAnalytics = AnalyticsBrowser.load({ writeKey });
    } catch (err) {
      console.error('Error loading analytics', err);
    }
  }

  return globalAnalytics;
};
