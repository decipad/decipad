import { MagicNumber } from '@decipad/editor-components';
import { MARK_MAGICNUMBER } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';

export const createMagicNumberPlugin = createPluginFactory({
  key: MARK_MAGICNUMBER,
  isLeaf: true,
  isInline: true,
  isVoid: true,

  component: (props) => {
    return <MagicNumber {...props} />;
  },
});
