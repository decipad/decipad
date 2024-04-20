/* eslint-disable no-console */
import { useCallback, useEffect, useState } from 'react';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import * as Sentry from '@sentry/react';
import ReactGA from 'react-ga';
import type { HandleClientEventArgs } from '@decipad/client-events';
import { ClientEventsContext, getAnalytics } from '@decipad/client-events';
import type { AnalyticsBrowser } from '@segment/analytics-next';

const IdentifyUserAnalytics: FC<PropsWithChildren> = ({ children }) => {
  const [analytics, setAnalytics] = useState<AnalyticsBrowser | undefined>(
    undefined
  );
  const { data: session } = useSession();
  const [userId, setUserId] = useState<string | undefined>();
  const [userEmail, setUserEmail] = useState<string | undefined>();

  useEffect(() => {
    const initializeAnalytics = async () => {
      const analyticsInstance: any = await getAnalytics();
      if (analyticsInstance) {
        setAnalytics(analyticsInstance[0]);
      }
    };

    initializeAnalytics();
  }, []);

  useEffect(() => {
    if (
      session?.user &&
      session.user.id &&
      session.user.email &&
      (session.user.id !== userId || session.user.email !== userEmail)
    ) {
      setUserId(session.user.id);
      setUserEmail(session.user.email);
    }
  }, [session, userEmail, userId]);

  useEffect(() => {
    if (analytics && userId !== undefined && userEmail !== undefined) {
      console.debug('analytics: identifying user with id', userId);
      analytics.identify(userId, {
        email: userEmail,
      });
    }
  }, [analytics, userId, userEmail]);

  useEffect(() => {
    if (session?.user?.id) {
      Sentry.setUser({
        id: session.user.id,
        email: session.user.email,
      });
    }
  }, [session?.user?.email, session?.user?.id]);

  return <>{children}</>;
};
const ClientEventsAnalytics: FC<PropsWithChildren> = ({ children }) => {
  const handleClientEvent = useCallback(
    async (clientEvent: HandleClientEventArgs) => {
      const analyticsTuple = await getAnalytics();
      const analytics = analyticsTuple?.[0]; // Extract AnalyticsBrowser instance
      if (!analytics) {
        return;
      }

      if ('segmentEvent' in clientEvent) {
        const { segmentEvent } = clientEvent;
        switch (segmentEvent.type) {
          case 'page': {
            await analytics.page(segmentEvent.category);
            break;
          }
          case 'action': {
            await analytics.track(segmentEvent.action, segmentEvent.props);
            break;
          }
        }
      }

      if ('gaEvent' in clientEvent) {
        ReactGA.event(clientEvent.gaEvent);
      }
    },
    []
  );

  return (
    <ClientEventsContext.Provider value={handleClientEvent}>
      {children}
    </ClientEventsContext.Provider>
  );
};

export const AnalyticsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  return (
    <IdentifyUserAnalytics>
      <ClientEventsAnalytics>{children}</ClientEventsAnalytics>
    </IdentifyUserAnalytics>
  );
};
