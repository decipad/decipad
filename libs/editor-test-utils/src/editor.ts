import { MyEditor } from '@decipad/editor-types';

type CreateEditorFunction = () => MyEditor;

interface Global {
  testEditor?: MyEditor;
}

export function editor(fallback: CreateEditorFunction): MyEditor {
  const g = global as Global;
  if (g.testEditor) {
    return g.testEditor;
  }
  return fallback();
}
