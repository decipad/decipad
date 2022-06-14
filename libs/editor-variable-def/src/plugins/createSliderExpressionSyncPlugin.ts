import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  MyElement,
  SliderElement,
  ExpressionElement,
} from '@decipad/editor-types';
import {
  getNextNode,
  getNode,
  getNodeEntry,
  getNodeString,
  getParentNode,
  getPreviousNode,
  insertText,
  isText,
} from '@udecode/plate';
import { parseNumberWithUnit } from '@decipad/computer';
import { clamp } from 'lodash';

export const createSliderExpressionSyncPlugin =
  createOverrideApplyPluginFactory({
    name: 'SLIDER_EXPRESSION_SYNC_PLUGIN',
    plugin: (editor, apply) => {
      return (op) => {
        apply(op);

        if (op.type !== 'set_node' && op.type !== 'insert_text') {
          return;
        }

        const entry = isText(getNode<MyElement>(editor, op.path))
          ? getParentNode<MyElement>(editor, op.path)
          : getNodeEntry<MyElement>(editor, op.path);
        if (!entry) {
          return;
        }

        const [node] = entry;

        if (
          op.type === 'set_node' &&
          node.type === ELEMENT_SLIDER &&
          'value' in op.newProperties
        ) {
          const [sliderNode, sliderPath] = entry;
          const expressionEntry = getPreviousNode<ExpressionElement>(editor, {
            at: sliderPath,
          });
          if (!expressionEntry) {
            return;
          }

          const [expressionNode, expressionPath] = expressionEntry;
          const [value, rest] =
            parseNumberWithUnit(getNodeString(expressionNode)) ?? [];

          if (Number(sliderNode.value) === value) {
            return;
          }

          insertText(editor, `${sliderNode.value}${rest ?? ''}`, {
            at: expressionPath,
          });
        }

        if (op.type === 'insert_text' && node.type === ELEMENT_EXPRESSION) {
          const [expressionNode, expressionPath] = entry;
          const sliderEntry = getNextNode<SliderElement>(editor, {
            at: expressionPath,
          });
          if (!sliderEntry) {
            return;
          }

          const [sliderNode, sliderPath] = sliderEntry;
          const [value] =
            parseNumberWithUnit(getNodeString(expressionNode)) ?? [];

          if (value == null || Number(sliderNode.value) === value) {
            return;
          }

          // Calling `apply` directly instead of `setNodes` at this stage will prevent this plugin
          // from being called again, preventing the expression to change to the clamped value.
          apply({
            type: 'set_node',
            path: sliderPath,
            properties: { value: sliderNode.value },
            newProperties: {
              // Clamping value here prevents triggering the slider's normalization, preventing the
              // expression to change to the clamped value.
              value: `${clamp(
                value,
                Number(sliderNode.min),
                Number(sliderNode.max)
              )}`,
            },
          });
        }
      };
    },
  });
