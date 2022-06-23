import { InlineNumber } from '@decipad/editor-components';
import { createTPluginFactory, DECORATE_INLINE_NUMBER } from '@decipad/editor-types';

export const createInlineNumberHighlightPlugin = createTPluginFactory({
  key: DECORATE_INLINE_NUMBER,
  isLeaf: true,

  component: (props) => <InlineNumber {...props} />,
});
