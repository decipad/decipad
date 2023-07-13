import { EditorPlaceholder, NotebookPage } from '@decipad/ui';
import { lazy } from 'react';
import { isServerSideRendering } from '@decipad/support';
import { Frame } from '../meta';
import { useAnimateMutations } from '../notebooks/notebook/hooks/useAnimateMutations';

const loadEditor = () => import(/* webpackChunkName: "embed" */ './Editor');
const EditorEmbed = lazy(loadEditor);

const Embed: React.FC = () => {
  useAnimateMutations();

  return (
    <NotebookPage
      notebook={
        <div data-editorloaded data-hydrated={!isServerSideRendering()}>
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<EditorPlaceholder />}
          >
            <EditorEmbed />
          </Frame>
        </div>
      }
      notebookIcon={<></>}
      sidebarOpen={false}
    />
  );
};
export default Embed;
