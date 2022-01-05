import { FC } from 'react';
import { Route, Switch } from 'react-router-dom';
import { RequireSession } from '../components/RequireSession';
import { RouteAnalytics } from '../components/RouteAnalytics';
import { decode as decodeVanityUrlComponent } from '../lib/vanityUrlComponent';
import { Home } from './Home';
import { Notebook } from './Notebook';
import { Playground } from './Playground';
import { Workspace } from './Workspace';

export function Router(): ReturnType<FC> {
  return (
    <Switch>
      <Route
        path="/workspaces/:workspaceid/pads/:padid"
        render={({ match }) => (
          <RequireSession allowSecret>
            <RouteAnalytics name="notebook">
              <Notebook
                workspaceId={match.params.workspaceid}
                notebookId={decodeVanityUrlComponent(match.params.padid)}
              />
            </RouteAnalytics>
          </RequireSession>
        )}
      />
      <Route
        path="/workspaces/:workspaceid"
        render={({ match }) => (
          <RequireSession>
            <RouteAnalytics name="workspace">
              <Workspace workspaceId={match.params.workspaceid} />
            </RouteAnalytics>
          </RequireSession>
        )}
      />
      <Route path="/playground">
        <RouteAnalytics name="playground">
          <Playground />
        </RouteAnalytics>
      </Route>
      <Route path="/">
        <RequireSession>
          <Home />
        </RequireSession>
      </Route>
      <Route render={() => <>Not Found</>} />
    </Switch>
  );
}
