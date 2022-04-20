import { createPluginFactory } from '@udecode/plate';
import { InlineVariable } from '@decipad/editor-components';
import { DECORATE_CODE_VARIABLE } from '../../constants';

export const createInlineVariablePlugin = createPluginFactory({
  key: DECORATE_CODE_VARIABLE,
  isLeaf: true,
  // isElement: true,

  component: (props) => {
    return <InlineVariable {...props} />;
  },
});
