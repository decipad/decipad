import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { EditableExpression } from '../components';

export const createCodeLinePlugin = createPluginFactory({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  decorate: () => () => {
    return undefined;
  },
  component: EditableExpression,
});
