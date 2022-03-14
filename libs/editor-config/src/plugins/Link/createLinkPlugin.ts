import { ELEMENT_LINK } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Link } from '../../plate-components';

export const createLinkPlugin = createPluginFactory({
  key: 'LINK_PLUGIN',
  type: ELEMENT_LINK,
  isInline: true,
  component: Link,
});
