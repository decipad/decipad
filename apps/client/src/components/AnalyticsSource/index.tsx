import { FC, useEffect, ReactNode } from 'react';
import { useClientEvents } from '@decipad/client-events';
import { useAnalytics } from '../../lib/useAnalytics';

export function AnalyticsSource({
  children,
}: {
  children: ReactNode;
}): ReturnType<FC> {
  const { subscribe } = useClientEvents();
  const analytics = useAnalytics();

  useEffect(() => {
    return subscribe((event) => {
      if (!analytics) {
        return;
      }
      switch (event.type) {
        case 'page': {
          analytics.page(event.category, event.props);
          break;
        }
        case 'action': {
          analytics.track(event.action, event.props);
        }
      }
    });
  }, [subscribe, analytics]);

  return <>{children}</>;
}
