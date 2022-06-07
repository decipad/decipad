import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
  MyElement,
  SliderElement,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import {
  getAboveNode,
  getNode,
  getNodeString,
  insertText,
  isBlock,
} from '@udecode/plate';
import { parseNumberWithUnit } from '@decipad/computer';

export const createSliderExpressionSyncPlugin =
  createOverrideApplyPluginFactory({
    name: 'SLIDER_EXPRESSION_SYNC_PLUGIN',
    plugin: (editor, apply) => {
      return (op) => {
        if (
          op.type === 'set_node' &&
          getNode<MyElement>(editor, op.path)?.type === ELEMENT_SLIDER &&
          'value' in op.newProperties
        ) {
          const { value } =
            op.newProperties as unknown as Partial<SliderElement>;
          const parentEntry = getAboveNode<VariableDefinitionElement>(editor, {
            at: op.path,
            match: (node) =>
              isBlock(editor, node) && node.type === ELEMENT_VARIABLE_DEF,
          });

          if (parentEntry) {
            const [parentNode, parentPath] = parentEntry;
            const [, rest] =
              parseNumberWithUnit(getNodeString(parentNode.children[1])) ?? [];

            insertText(editor, `${value}${rest ?? ''}`, {
              at: [...parentPath, 1],
            });
          }
        }

        apply(op);
      };
    },
  });
