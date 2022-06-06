import { MyEditor } from '@decipad/editor-types';

interface Global {
  testEditor?: MyEditor;
  beforeTests?: () => void;
}

export const setGlobalEditor = (editor: MyEditor) => {
  const g = global as Global;
  g.beforeTests = () => {
    g.testEditor = editor;
  };
};
