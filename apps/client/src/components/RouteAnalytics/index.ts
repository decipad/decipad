import { FC, useState, useEffect } from 'react';
import { useRouteMatch } from 'react-router-dom';
import { Analytics, AnalyticsBrowser } from '@segment/analytics-next';

const writeKey = process.env.NEXT_PUBLIC_ANALYTICS_WRITE_KEY;

export function RouteAnalytics({
  children,
}: {
  children: JSX.Element;
}): ReturnType<FC> {
  const [analytics, setAnalytics] = useState<Analytics | undefined>(undefined);

  useEffect(() => {
    if (writeKey) {
      const loadAnalytics = async () => {
        const [response] = await AnalyticsBrowser.load({ writeKey });
        setAnalytics(response);
      };
      loadAnalytics();
    }
  }, []);

  const notebookMatch = useRouteMatch('/workspaces/:workspaceid/pads/:padid');

  useEffect(() => {
    if (analytics) {
      if (notebookMatch) {
        analytics.page('modeling', 'notebook');
      }
    }
  }, [analytics, notebookMatch]);

  return children;
}
