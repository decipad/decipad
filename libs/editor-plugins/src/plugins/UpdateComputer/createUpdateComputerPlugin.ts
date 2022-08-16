import { Subject } from 'rxjs';
import debounce from 'lodash.debounce';
import { Computer, ComputeRequest } from '@decipad/computer';
import { MyPlatePlugin, ExternalRefs } from '@decipad/editor-types';
import { editorToProgram } from '@decipad/editor-language-elements';

export interface UpdateComputerPluginProps {
  computeRequests: Subject<ComputeRequest>;
}

const debouncePushComputeMs = 300;
const debounceMaxWaitMs = 5000;

export const createUpdateComputerPlugin = (
  computer: Computer,
  externalRefs?: ExternalRefs
): MyPlatePlugin => ({
  key: 'UPDATE_COMPUTER_PLUGIN',
  withOverrides: (editor) => {
    const { onChange } = editor;
    const compute = () => {
      computer.pushCompute(editorToProgram(editor, externalRefs));
    };

    const debounceCompute = debounce(compute, debouncePushComputeMs, {
      maxWait: debounceMaxWaitMs,
    });

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      debounceCompute();
      onChange();
    };

    if (externalRefs) {
      externalRefs.onChange(debounceCompute);
    }

    debounceCompute();

    return editor;
  },
});
