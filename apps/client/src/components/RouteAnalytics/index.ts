import { FC, useEffect } from 'react';
import { useAnalytics } from '../../lib/useAnalytics';

interface RouteAnalyticsProps {
  children: JSX.Element;
  name: string;
}

export function RouteAnalytics({
  children,
  name,
}: RouteAnalyticsProps): ReturnType<FC> {
  const analytics = useAnalytics();

  useEffect(() => {
    if (analytics != null) {
      analytics.page(name);
    }
  }, [analytics, name]);

  return children;
}
