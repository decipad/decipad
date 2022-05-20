import { someNode, TNode, TOperation } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { createOverrideApplyPluginFactory } from '../../pluginFactories';

export const createNewElementIdOnSplitPlugin = createOverrideApplyPluginFactory(
  {
    name: 'CREATE_NEW_ELEMENT_ID_ON_SPLIT_PLUGIN',
    plugin: (editor, apply) => (op: TOperation) => {
      if (op.type === 'split_node') {
        const node = op.properties as TNode;

        // only for elements (node with a type) or all nodes if `filterText=false`
        let { id } = node;

        /**
         * Create a new id if:
         * - the id in the new node is already being used in the editor or,
         * - the node has no id
         */
        if (
          id == null ||
          someNode(editor, {
            match: { id },
            at: [],
          })
        ) {
          id = nanoid();
        }

        return apply({
          ...op,
          properties: {
            ...op.properties,
            id,
          },
        });
      }
      return apply(op);
    },
  }
);
