import { createPluginFactory } from '@udecode/plate';
import { InlineVariable } from '@decipad/editor-components';
import { MARK_INLINEVAR } from '@decipad/editor-types';

export const createInlineVariablePlugin = createPluginFactory({
  key: MARK_INLINEVAR,
  isLeaf: true,

  component: (props) => {
    return <InlineVariable {...props} />;
  },
});
