import type { ClientEvent } from '@decipad/client-events';
import { ClientEventsContext } from '@decipad/client-events';
import { useSession } from 'next-auth/react';
import type { ReactNode, FC } from 'react';
import { useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { hasUpdate as getHasUpdate } from './providers/UpdatesProvider';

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
  const { status } = useSession();

  useEffect(() => {
    // reload on location changes
    const { hasUpdate, triggerReload } = getHasUpdate();
    if (hasUpdate && status === 'authenticated') {
      triggerReload();
    }
  }, [status, url]);

  useEffect(() => {
    clientEvent({ segmentEvent: { type: 'page', category, url } });
  }, [clientEvent, category, url]);

  return <>{children}</>;
}
