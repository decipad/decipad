// import { Editor } from 'slate';
import {
  // getPlatePluginTypes,
  getRenderElement,
  PlatePlugin,
} from '@udecode/plate';
import { ELEMENT_IMPORT_DATA } from '@decipad/ui';

// interface UseImportDataPluginArguments {
//   editor?: Editor;
// }

export const useImportDataPlugin = (): PlatePlugin => ({
  renderElement: getRenderElement(ELEMENT_IMPORT_DATA),
});
