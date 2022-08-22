import { ClientEventContextType } from '@decipad/client-events';
import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import { getNode } from '@udecode/plate';

export const createUserEventPlugin = (events: ClientEventContextType) => {
  return createOverrideApplyPluginFactory({
    name: 'SLIDER_EXPRESSION_SYNC_PLUGIN',
    plugin: (editor, apply) => {
      return (op) => {
        apply(op);
        if (op.type !== 'set_selection') {
          const node = getNode(editor, op.path.slice(0, op.path.length - 1));

          if (op.type === 'insert_text') {
            events({
              type: 'action',
              action: 'element interaction',
              props: {
                element: node.type,
              },
            });
          }
        }
      };
    },
  })();
};
