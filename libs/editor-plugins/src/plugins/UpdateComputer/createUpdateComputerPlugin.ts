import { Computer, ComputeRequest } from '@decipad/computer';
import { MyPlatePlugin, ExternalRefs } from '@decipad/editor-types';
import { editorToProgram } from '@decipad/editor-language-elements';
import { Subject } from 'rxjs';

export interface UpdateComputerPluginProps {
  computeRequests: Subject<ComputeRequest>;
}

export const createUpdateComputerPlugin = (
  computer: Computer,
  externalRefs?: ExternalRefs
): MyPlatePlugin => ({
  key: 'UPDATE_COMPUTER_PLUGIN',
  withOverrides: (editor) => {
    const { onChange } = editor;
    computer.pushCompute(editorToProgram(editor, externalRefs));
    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      computer.pushCompute(editorToProgram(editor, externalRefs));
      onChange();
    };

    return editor;
  },
});
