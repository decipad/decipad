import { notebooks } from '@decipad/routing';
import { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ErrorPage, Frame, RequireSession } from '../meta';

const loadNotebook = () =>
  import(/* webpackChunkName: "workspace" */ './notebook/Notebook');
const Notebook = lazy(loadNotebook);

// prefetch
loadNotebook();

const Notebooks: React.FC = () => {
  return (
    <RequireSession>
      <Routes>
        <Route
          path={notebooks({}).notebook.template}
          element={
            <Frame Heading="h1" title={null}>
              <Notebook />
            </Frame>
          }
        />
        <Route path="*" element={<ErrorPage Heading="h1" wellKnown="404" />} />
      </Routes>
    </RequireSession>
  );
};
export default Notebooks;
