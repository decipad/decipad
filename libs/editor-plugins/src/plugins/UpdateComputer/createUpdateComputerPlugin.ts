import { Subject } from 'rxjs';
import { Computer, ComputeRequest } from '@decipad/computer';
import {
  MyPlatePlugin,
  ExternalRefs,
  ExternalRefMap,
} from '@decipad/editor-types';
import { editorToProgram } from '@decipad/editor-language-elements';

export interface UpdateComputerPluginProps {
  computeRequests: Subject<ComputeRequest>;
}

export const createUpdateComputerPlugin = (
  computer: Computer,
  externalRefs: ExternalRefs
): MyPlatePlugin => ({
  key: 'UPDATE_COMPUTER_PLUGIN',
  withOverrides: (editor) => {
    const { onChange } = editor;
    let latestRefs: ExternalRefMap = externalRefs;
    const compute = async (refs?: ExternalRefMap) => {
      computer.pushCompute(
        await editorToProgram(editor, computer, new Map(refs ?? latestRefs))
      );
    };

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      compute();
      onChange();
    };

    if (externalRefs) {
      externalRefs.onChange((newRefs) => {
        latestRefs = newRefs;
        compute(newRefs);
      });
    }

    compute();

    return editor;
  },
});
