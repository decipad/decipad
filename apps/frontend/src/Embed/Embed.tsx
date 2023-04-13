import { EmbedPage } from '@decipad/ui';
import { lazy } from 'react';
import { useAnimateMutations } from '../notebooks/notebook/hooks/useAnimateMutations';

const loadEditor = () =>
  import(/* webpackChunkName: "playground-editor" */ './Editor');
const EditorEmbed = lazy(loadEditor);
const loadEditorIcon = () =>
  import(/* webpackChunkName: "playground-editor-icon" */ './EditorIcon');

// prefetch
loadEditorIcon().then(loadEditor);

const Embed: React.FC = () => {
  useAnimateMutations();

  return <EmbedPage notebook={<EditorEmbed />} />;
};
export default Embed;
