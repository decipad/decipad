import { Computer } from '@decipad/computer';
import { getPlateActions, PlatePlugin } from '@udecode/plate';

export const createRedecorateOnComputerChangePlugin = (
  computer: Computer
): PlatePlugin => ({
  key: 'REDECORATE_ON_COMPUTER_CHANGE_PLUGIN',
  withOverrides: (editor) => {
    setTimeout(() => {
      computer.results.subscribe(() => {
        getPlateActions(editor.id).redecorate();
      });
    }, 3000);

    return editor;
  },
});
