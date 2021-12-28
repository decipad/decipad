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

  const notebookMatch = useRouteMatch({
    path: '/workspaces/:workspaceid/pads/:padid',
    exact: true,
    strict: true,
  });
  const playgroundMatch = useRouteMatch({
    path: '/playground',
    exact: true,
    strict: true,
  });
  const workspaceMatch = useRouteMatch({
    path: '/workspaces/:workspaceid',
    exact: true,
    strict: true,
  });

  useEffect(() => {
    if (analytics) {
      if (notebookMatch && lastMatch !== notebookMatch.url) {
        setLastMatch(notebookMatch.url);
        analytics.page('notebook');
      } else if (playgroundMatch && lastMatch !== playgroundMatch.url) {
        setLastMatch(playgroundMatch.url);
        analytics.page('playground');
      } else if (workspaceMatch && lastMatch !== workspaceMatch.url) {
        setLastMatch(workspaceMatch.url);
        analytics.page('workspace');
      }
    }
  }, [analytics, lastMatch, notebookMatch, playgroundMatch, workspaceMatch]);

  return children;
}
