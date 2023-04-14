import { EmbedPage } from '@decipad/ui';
import { lazy } from 'react';
import { useAnimateMutations } from '../notebooks/notebook/hooks/useAnimateMutations';

const loadEditor = () =>
  import(/* webpackChunkName: "playground-editor" */ './EditorThird');
const EditorEmbedThird = lazy(loadEditor);
const loadEditorIcon = () =>
  import(/* webpackChunkName: "playground-editor-icon" */ './EditorIcon');

// prefetch
loadEditorIcon().then(loadEditor);

const EmbedThird: React.FC = () => {
  useAnimateMutations();

  return <EmbedPage notebook={<EditorEmbedThird />} />;
};
export default EmbedThird;
