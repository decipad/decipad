import { Switch, Route } from 'react-router-dom';
import Playground from '../../routes/Playground';
import Home from '../../routes/Home';
import Workspace from '../../routes/Workspace';
import Pad from '../../routes/Pad';

export default function Router() {
  console.log('Router');
  return (
    <Switch>
      <Route
        path="/workspaces/:workspaceid/pads/:padid"
        render={({ match }) => (
          <Pad
            workspaceId={match.params.workspaceid}
            padId={match.params.padid}
          />
        )}
      />
      <Route
        path="/workspaces/:workspaceid"
        render={({ match }) => (
          <Workspace workspaceId={match.params.workspaceid} />
        )}
      />
      <Route path="/playground">
        <Playground />
      </Route>
      <Route path="/">
        <Home />
      </Route>
      <Route render={() => <>Not Found</>} />
    </Switch>
  );
}
