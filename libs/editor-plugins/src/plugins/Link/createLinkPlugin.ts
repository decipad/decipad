import { ELEMENT_LINK } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Link } from '@decipad/editor-components';

export const createLinkPlugin = createPluginFactory({
  key: ELEMENT_LINK,
  type: ELEMENT_LINK,
  isInline: true,
  component: Link,
});
