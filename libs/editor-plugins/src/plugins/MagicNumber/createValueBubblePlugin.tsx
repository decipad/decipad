import { createTPluginFactory, MARK_VALUE_BUBBLE } from '@decipad/editor-types';
import { InlineBubble } from '@decipad/editor-components';
import { createNormalizeMagicNumbersPlugin } from './plugins';

export const createValueBubblePlugin = createTPluginFactory({
  key: MARK_VALUE_BUBBLE,
  type: MARK_VALUE_BUBBLE,
  isInline: true,
  // isElement: true,
  // isVoid: true,
  isLeaf: true,
  // withOverrides: withMagicNumberOverrides,
  // decorate: decorateCode(computer, MARK_VALUE_BUBBLE),
  component: InlineBubble,
  plugins: [createNormalizeMagicNumbersPlugin()],
});
