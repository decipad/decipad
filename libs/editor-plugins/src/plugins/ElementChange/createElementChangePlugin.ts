import { MyPlatePlugin } from '@decipad/editor-types';
import { findNode } from '@udecode/plate';

export const createElementChangePlugin = (): MyPlatePlugin => {
  return {
    key: 'ELEMENT_CHANGE_PLUGIN',
    withOverrides: (editor) => {
      const { apply } = editor;

      // eslint-disable-next-line no-param-reassign
      editor.apply = (op) => {
        console.log('Bruh i am intercepting apply editor function', op);

        if (Array.isArray(op.path)) {
          const node = findNode(editor, { at: op.path });
          console.log(node);
        }

        apply(op);
      };

      return editor;
    },
  };
};
