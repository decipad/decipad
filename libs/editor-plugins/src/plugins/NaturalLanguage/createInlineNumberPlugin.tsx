import { createPluginFactory } from '@udecode/plate';
import { InlineNumber } from '@decipad/editor-components';
import { DECORATE_INLINE_NUMBER } from '../../constants';

export const createInlineNumberPlugin = createPluginFactory({
  key: DECORATE_INLINE_NUMBER,
  isLeaf: true,
  component: InlineNumber,
});
