import { Import } from '@decipad/editor-components';
import { ELEMENT_IMPORT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { withImportOverrides } from './withImportOverrides';

export const createImportPlugin = createPluginFactory({
  key: ELEMENT_IMPORT,
  isElement: true,
  component: Import,
  withOverrides: withImportOverrides,
});
