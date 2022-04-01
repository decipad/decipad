import { createPluginFactory } from '@udecode/plate';
import { AutoCompleteMenuAnchor } from '@decipad/editor-components';
import { DECORATE_MENU_ANCHOR } from '../../constants';

export const createAutoCompleteMenuAnchorPlugin = createPluginFactory({
  key: DECORATE_MENU_ANCHOR,
  isLeaf: true,
  // isElement: true,

  component: (props) => {
    return <AutoCompleteMenuAnchor {...props} />;
  },
});

