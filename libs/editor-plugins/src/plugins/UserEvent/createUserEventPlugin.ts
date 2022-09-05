import { ClientEventContextType } from '@decipad/client-events';
import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import { BaseElement } from '@decipad/editor-types';
import { getParentNode } from '@udecode/plate';

export const createUserEventPlugin = (events: ClientEventContextType) => {
  return createOverrideApplyPluginFactory({
    name: 'CREATE_USER_EVENTS_PLUGIN',
    plugin: (editor, apply) => {
      return (op) => {
        apply(op);
        if (op.type !== 'set_selection') {
          if (op.type === 'insert_text') {
            const parentNode = getParentNode(editor, op.path);
            if (!parentNode) return;

            const node = parentNode[0] as unknown as BaseElement;

            events({
              type: 'action',
              action: 'element interaction',
              props: {
                element: node,
              },
            });
          } else if (op.type === 'insert_node') {
            if ('id' in op.node) {
              events({
                type: 'action',
                action: 'element creation',
                props: {
                  element: op.node as BaseElement,
                },
              });
            }
          }
        }
      };
    },
  })();
};
