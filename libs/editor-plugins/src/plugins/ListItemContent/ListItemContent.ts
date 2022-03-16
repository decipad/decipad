import { ELEMENT_LIC } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { ListItemContent } from '../../plate-components';

export const createListItemContentPlugin = createPluginFactory({
  key: 'CODE_LINE_PLUGIN',
  type: ELEMENT_LIC,
  isElement: true,
  component: ListItemContent,
});
