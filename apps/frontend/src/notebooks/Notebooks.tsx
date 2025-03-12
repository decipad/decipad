import { notebooks } from '@decipad/routing';
import { Routes, Route } from 'react-router-dom';
import { ErrorPage, RequireSession, RouteEvents } from '../meta';
import Notebook, { NotebookEditor } from './notebook/Notebook';
import NotebookInvite from './notebookInvite/notebookInvite';
import { WelcomeNotebookRedirect } from '../Onboard/WelcomeNotebookRedirect';
import { DataMode, DataModeIntegrationList, IntegrationRoute } from './notebook/DataMode';

const Notebooks: React.FC = () => {
  const routeDefs = notebooks({});

  return (
    <Routes>
      <Route
        path=":notebook/:tab?"
        element={
          <RouteEvents category="Notebook Loaded">
            <Notebook />
          </RouteEvents>
        }
      >
        <Route index element={
          <NotebookEditor />
        } />
        <Route path="data-tab">
          <Route path=":integration" element={<IntegrationRoute />} />
          <Route path="" element={<DataMode />}>
            <Route index element={<DataModeIntegrationList />} />
          </Route>
        </Route>
      </Route>
      <Route
        path={routeDefs.acceptInvite.template}
        element={
          <RouteEvents category="Notebook Loaded">
            <RequireSession>
              <NotebookInvite />
            </RequireSession>
          </RouteEvents>
        }
      />
      <Route
        path={routeDefs.welcomeNotebook.template}
        element={<WelcomeNotebookRedirect />}
      />
      <Route
        path="*"
        element={
          <RequireSession>
            <ErrorPage Heading="h1" wellKnown="404" />
          </RequireSession>
        }
      />
    </Routes >
  );
};
export default Notebooks;
