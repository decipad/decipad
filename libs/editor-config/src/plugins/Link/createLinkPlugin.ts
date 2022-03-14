import { ELEMENT_LINK } from '@decipad/editor-types';
import { PlatePlugin } from '@udecode/plate';
import { Link } from '../../plate-components';

export const createLinkPlugin = (): PlatePlugin => {
  return {
    key: 'CREATE_LINK_PLUGIN',
    type: ELEMENT_LINK,
    isInline: true,
    component: Link,
  };
};
