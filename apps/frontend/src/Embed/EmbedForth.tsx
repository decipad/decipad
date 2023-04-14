import { EmbedPage } from '@decipad/ui';
import { lazy } from 'react';
import { useAnimateMutations } from '../notebooks/notebook/hooks/useAnimateMutations';

const loadEditor = () =>
  import(/* webpackChunkName: "playground-editor" */ './EditorForth');
const EditorEmbedForth = lazy(loadEditor);
const loadEditorIcon = () =>
  import(/* webpackChunkName: "playground-editor-icon" */ './EditorIcon');

// prefetch
loadEditorIcon().then(loadEditor);

const EmbedForth: React.FC = () => {
  useAnimateMutations();

  return <EmbedPage notebook={<EditorEmbedForth />} />;
};
export default EmbedForth;
