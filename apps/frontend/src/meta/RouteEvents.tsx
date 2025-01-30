import type { ClientEvent } from '@decipad/client-events';
import { ClientEventsContext, getAnalytics } from '@decipad/client-events';
import { useSession } from 'next-auth/react';
import type { ReactNode, FC } from 'react';
import { useContext, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { hasUpdate } from './providers/UpdatesProvider';

type PageEvent = ClientEvent & { type: 'page' };
type PlainPageEvent = PageEvent;

interface RouteEventsProps {
  children: ReactNode;
  category: PlainPageEvent['category'];
}

export function RouteEvents({
  children,
  category,
}: RouteEventsProps): ReturnType<FC> {
  const clientEvent = useContext(ClientEventsContext);
  const { pathname: url } = useLocation();
  const { status, data: session } = useSession();

  const analyticsP = useMemo(() => getAnalytics(), []);

  useEffect(() => {
    analyticsP.then((analytics) => {
      if (analytics && session?.user) {
        analytics.identify(session.user.id, {
          email: session.user.email ?? '',
        });
      }
    });
  }, [analyticsP, session]);

  useEffect(() => {
    // reload on location changes
    if (hasUpdate() && status === 'authenticated') {
      global.location.reload();
    }
  }, [status, url]);

  useEffect(() => {
    clientEvent({ segmentEvent: { type: 'page', category, url } });
  }, [clientEvent, category, url]);

  return <>{children}</>;
}
