import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { PlatePlugin } from '@udecode/plate';
import { CodeSyntax, EditableExpression } from '../components';
import { decorateCodeLine } from './decorateCodeLine';
import { DECORATION_CODE_SYNTAX } from '../constants';

export const createCodeLinePlugin = (): PlatePlugin => ({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: EditableExpression,
  plugins: [
    {
      key: DECORATION_CODE_SYNTAX,
      type: DECORATION_CODE_SYNTAX,
      isLeaf: true,
      decorate: decorateCodeLine,
      component: CodeSyntax,
    },
  ],
});
