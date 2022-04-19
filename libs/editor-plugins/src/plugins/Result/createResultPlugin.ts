import { createPluginFactory } from '@udecode/plate';
import { ELEMENT_RESULT } from '@decipad/editor-types';
import { Result } from '@decipad/editor-components';
// import { deserializeCodeBlockHtml } from './deserializeCodeBlockHtml';
// import { serializeCodeBlockHtml } from './serializeCodeBlockHtml';

export const createResultPlugin = createPluginFactory({
  key: ELEMENT_RESULT,
  isElement: true,
  component: Result,
  // deserializeHtml: deserializeCodeBlockHtml,
  // serializeHtml: serializeCodeBlockHtml,
});
