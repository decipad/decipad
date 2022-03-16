import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { CodeLine } from '../../plate-components';

export const createCodeLinePlugin = createPluginFactory({
  key: 'CODE_LINE_PLUGIN',
  type: ELEMENT_CODE_LINE,
  isElement: true,
  component: CodeLine,
  isVoid: true,
});
