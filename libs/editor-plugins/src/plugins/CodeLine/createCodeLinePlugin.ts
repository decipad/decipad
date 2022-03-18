import { createPluginFactory } from '@udecode/plate';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { CodeLine } from '@decipad/editor-components';

export const createCodeLinePlugin = createPluginFactory({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: CodeLine,
});
