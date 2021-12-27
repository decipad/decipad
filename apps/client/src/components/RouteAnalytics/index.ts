import { FC, useState, useEffect } from 'react';
import { useRouteMatch } from 'react-router-dom';
import { useAnalytics } from '../../lib/useAnalytics';

export function RouteAnalytics({
  children,
}: {
  children: JSX.Element;
}): ReturnType<FC> {
  const analytics = useAnalytics();
  const [lastMatch, setLastMatch] = useState<string | undefined>();

  const notebookMatch = useRouteMatch('/workspaces/:workspaceid/pads/:padid');
  const playgroundMatch = useRouteMatch('/playground');

  useEffect(() => {
    if (analytics) {
      if (notebookMatch && lastMatch !== notebookMatch.url) {
        setLastMatch(notebookMatch.url);
        analytics.page('modeling', 'notebook');
      }
      if (playgroundMatch && lastMatch !== playgroundMatch.url) {
        setLastMatch(playgroundMatch.url);
        analytics.page('modeling', 'playground');
      }
    }
  }, [analytics, lastMatch, notebookMatch, playgroundMatch]);

  return children;
}
