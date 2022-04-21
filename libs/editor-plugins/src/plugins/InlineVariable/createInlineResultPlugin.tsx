import { createPluginFactory } from '@udecode/plate';
import { InlineVariable } from '@decipad/editor-components';
import { MARK_INLINERES } from '@decipad/editor-types';

export const createInlineResultPlugin = createPluginFactory({
  key: MARK_INLINERES,
  isLeaf: true,

  component: (props) => {
    return <InlineVariable hideVariable {...props} />;
  },
});
