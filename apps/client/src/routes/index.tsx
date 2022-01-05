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
          <RouteAnalytics name="notebook">
            <RequireSession allowSecret>
              <Notebook
                workspaceId={match.params.workspaceid}
                notebookId={decodeVanityUrlComponent(match.params.padid)}
              />
            </RequireSession>
          </RouteAnalytics>
        )}
      />
      <Route
        path="/workspaces/:workspaceid"
        render={({ match }) => (
          <RouteAnalytics name="workspace">
            <RequireSession>
              <Workspace workspaceId={match.params.workspaceid} />
            </RequireSession>
          </RouteAnalytics>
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
