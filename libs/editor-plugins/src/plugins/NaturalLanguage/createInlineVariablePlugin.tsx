import { createPluginFactory } from '@udecode/plate';
import { InlineVariableComponent } from '@decipad/editor-components';
import { DECORATE_INLINE_VARIABLE } from '../../constants';

export const createInlineVariablePlugin = createPluginFactory({
  key: DECORATE_INLINE_VARIABLE,
  isLeaf: true,
  component: InlineVariableComponent,
});
