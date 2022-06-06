import { Computer } from '@decipad/computer';
import {
  createTPlateEditor,
  MyEditor,
  MyPlatePlugin,
} from '@decipad/editor-types';
import * as configuration from '../configuration';

export type CreateEditorProps =
  | {
      editor?: MyEditor;
      notebookId?: string;
      plugins?: MyPlatePlugin[];
      computer?: Computer;
    }
  | undefined;

export function createEditor({
  editor: slateEditor,
  notebookId,
  computer = new Computer(),
  plugins = configuration.plugins(computer),
}: CreateEditorProps = {}) {
  return createTPlateEditor({
    id: notebookId,
    editor: slateEditor,
    plugins,
  });
}
