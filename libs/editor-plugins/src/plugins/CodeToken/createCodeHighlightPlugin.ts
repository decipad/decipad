import { createMyPluginFactory, DECORATE_CODE } from '@decipad/editor-types';
import { CodeToken } from './CodeToken';

export const createCodeHighlightPlugin = createMyPluginFactory({
  key: DECORATE_CODE,
  isLeaf: true,
  component: CodeToken,
});
