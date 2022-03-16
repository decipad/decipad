import { ComputeRequest } from '@decipad/language';
import { Editor } from '@decipad/editor-types';
import { Subject } from 'rxjs';
import { PlatePlugin } from '@udecode/plate';
import { documentToProgram } from '@decipad/editor-language-components';

export interface UpdateComputerPluginProps {
  computeRequests: Subject<ComputeRequest>;
}

export const createUpdateComputerPlugin = ({
  computeRequests,
}: UpdateComputerPluginProps): PlatePlugin => ({
  key: 'UPDATE_COMPUTER_PLUGIN',
  handlers: {
    onChange: (editor) => () => {
      computeRequests.next({
        program: documentToProgram((editor as unknown as Editor).children),
      });
    },
  },
});
