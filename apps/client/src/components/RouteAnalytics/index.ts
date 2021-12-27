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
  // const workspaceMatch = useRouteMatch('/workspaces/:workspaceid');

  useEffect(() => {
    if (analytics) {
      if (notebookMatch && lastMatch !== notebookMatch.url) {
        setLastMatch(notebookMatch.url);
        analytics.page('notebook');
      }
      if (playgroundMatch && lastMatch !== playgroundMatch.url) {
        setLastMatch(playgroundMatch.url);
        analytics.page('playground');
      }
      /* if (workspaceMatch && lastMatch !== workspaceMatch.url) {
        setLastMatch(workspaceMatch.url);
        analytics.page('playground');
      } */
    }
  }, [
    analytics,
    lastMatch,
    notebookMatch,
    playgroundMatch /* , workspaceMatch */,
  ]);

  return children;
}
