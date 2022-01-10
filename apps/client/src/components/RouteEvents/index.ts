import { FC, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useClientEvents } from '@decipad/client-events';

interface RouteAnalyticsProps {
  children: JSX.Element;
  category: string;
}

export function RouteEvents({
  children,
  category,
}: RouteAnalyticsProps): ReturnType<FC> {
  const { emit } = useClientEvents();
  const location = useLocation();

  useEffect(() => {
    emit({ type: 'page', category, url: location.pathname });
  }, [emit, category, location]);

  return children;
}
