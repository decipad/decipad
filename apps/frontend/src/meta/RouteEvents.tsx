import { ClientEvent, ClientEventsContext } from '@decipad/client-events';
import { ReactNode, FC, useContext, useEffect } from 'react';
import { useLocation, useNavigation } from 'react-router-dom';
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
  const { state: navigationState } = useNavigation();
  const clientEvent = useContext(ClientEventsContext);

  const { pathname: url } = useLocation();

  useEffect(() => {
    // reload on updates
    if (navigationState === 'loading' && hasUpdate()) {
      global.location.reload();
    }
  }, [navigationState]);

  useEffect(() => {
    clientEvent({ type: 'page', category, url });
  }, [clientEvent, category, url]);

  return <>{children}</>;
}
