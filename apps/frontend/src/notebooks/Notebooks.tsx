import { notebooks } from '@decipad/routing';
import { Routes, Route, Outlet } from 'react-router-dom';
import { ErrorPage, RequireSession, RouteEvents } from '../meta';
import Notebook from './notebook/Notebook';
import NotebookInvite from './notebookInvite/notebookInvite';
import { WelcomeNotebookRedirect } from '../Onboard/WelcomeNotebookRedirect';
import { Editor } from './notebook/LoadComponents';
import { DataMode, IntegrationRoute } from './notebook/DataMode';
import { slimBlockWidth } from 'libs/ui/src/styles/editor-layout';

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
          <Editor />
        } />
        <Route path="data-tab" element={
          <div css={{
            display: 'grid',
            gridTemplateColumns: `64px 1fr ${slimBlockWidth}px 1fr 64px`,
          }}>
            <Outlet />
          </div>
        }>
          <Route index element={<DataMode />} />
          <Route path=":integration" element={<IntegrationRoute />} />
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
