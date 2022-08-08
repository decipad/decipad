import { Import } from '@decipad/editor-components';
import { ELEMENT_IMPORT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { withImportDataOverrides } from './withImportDataOverrides';

export const createImportDataPlugin = createPluginFactory({
  key: ELEMENT_IMPORT,
  isElement: true,
  component: Import,
  withOverrides: withImportDataOverrides,
});
