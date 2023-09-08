import { TabEditor } from '@decipad/editor-types';
import { YjsEditor } from '@decipad/slate-yjs';

export const asLocalEditor = <T>(editor: TabEditor, fn: () => T): T => {
  return YjsEditor.asLocal(editor as unknown as YjsEditor, fn);
};
