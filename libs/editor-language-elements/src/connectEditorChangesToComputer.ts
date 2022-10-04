import { Computer } from '@decipad/computer';
import { MyEditor } from '@decipad/editor-types';
import { editorToProgram } from './editorToProgram';

export const connectEditorChangesToComputer = (
  editor: MyEditor,
  computer: Computer
) => {
  const { onChange } = editor;
  const compute = async () => {
    computer.pushCompute(await editorToProgram(editor, computer));
  };

  // eslint-disable-next-line no-param-reassign
  editor.onChange = () => {
    compute();
    onChange();
  };

  compute();
};
