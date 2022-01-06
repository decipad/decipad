import { FC, useEffect } from 'react';
import { useClientEvents } from '@decipad/client-events';

interface RouteAnalyticsProps {
  children: JSX.Element;
  category: string;
  url: string;
}

export function RouteEvents({
  children,
  category,
  url,
}: RouteAnalyticsProps): ReturnType<FC> {
  const { emit } = useClientEvents();

  useEffect(() => {
    emit({ type: 'page', category, url });
  }, [emit, category, url]);

  return children;
}
