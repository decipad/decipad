import { MyPlatePlugin } from '@decipad/editor-types';
import { onDropExpression } from './onDropExpression';

export const createOnDropExpressionPlugin = (): MyPlatePlugin => ({
  key: 'ON_DROP_EXPRESSION_PLUGIN',
  handlers: {
    onDrop: onDropExpression,
  },
});
