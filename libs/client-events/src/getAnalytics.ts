/* eslint-disable no-console */
import { env } from '@decipad/utils';
import { AnalyticsBrowser } from '@segment/analytics-next';
import { isServerSideRendering } from '@decipad/support';
import { getSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ReactGA from 'react-ga';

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
  const writeKey = env.VITE_ANALYTICS_WRITE_KEY;
  if (writeKey) {
    try {
      globalAnalytics = AnalyticsBrowser.load({ writeKey });
    } catch (err) {
      throw new Error('Error loading analytics');
    }
  }

  return globalAnalytics;
};

const TRACKING_ID = 'G-FCRLZ0V4Q1'; // Replace with your Google Analytics tracking ID
ReactGA.initialize(TRACKING_ID);

export const useGAPageTracking = () => {
  const location = useLocation();

  useEffect(() => {
    ReactGA.pageview(window.location.pathname + window.location.search);
  }, [location]);
};
