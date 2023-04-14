import { EmbedPage } from '@decipad/ui';
import { lazy } from 'react';
import { useAnimateMutations } from '../notebooks/notebook/hooks/useAnimateMutations';

const loadEditor = () =>
  import(/* webpackChunkName: "playground-editor" */ './EditorSecond');
const EditorEmbedSecond = lazy(loadEditor);
const loadEditorIcon = () =>
  import(/* webpackChunkName: "playground-editor-icon" */ './EditorIcon');

// prefetch
loadEditorIcon().then(loadEditor);

const EmbedSecond: React.FC = () => {
  useAnimateMutations();

  return <EmbedPage notebook={<EditorEmbedSecond />} />;
};
export default EmbedSecond;
