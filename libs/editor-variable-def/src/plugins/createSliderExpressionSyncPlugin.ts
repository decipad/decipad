import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
  MyElement,
  SliderElement,
  VariableDefinitionElement,
  MyEditor,
  ExpressionElement,
} from '@decipad/editor-types';
import {
  getAboveNode,
  getNextNode,
  getNode,
  getNodeEntry,
  getNodeString,
  getParentNode,
  getPreviousNode,
  insertText,
  isElement,
  isText,
  setNodes,
} from '@udecode/plate';
import { Path } from 'slate';
import { parseNumberWithUnit } from '@decipad/computer';
import { clamp } from 'lodash';

const getAboveSliderVariableDef = (editor: MyEditor, at: Path) =>
  getAboveNode<VariableDefinitionElement>(editor, {
    at,
    match: (node) =>
      isElement(node) &&
      node.type === ELEMENT_VARIABLE_DEF &&
      node.variant === 'slider',
  });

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

          setNodes(
            editor,
            {
              value: `${clamp(
                value,
                Number(sliderNode.min),
                Number(sliderNode.max)
              )}`,
            },
            { at: sliderPath }
          );
        }
      };
    },
  });
