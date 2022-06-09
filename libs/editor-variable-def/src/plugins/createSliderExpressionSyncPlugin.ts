import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
  MyElement,
  SliderElement,
  VariableDefinitionElement,
  MyEditor,
} from '@decipad/editor-types';
import {
  getAboveNode,
  getNode,
  getNodeString,
  insertText,
  isElement,
  setNodes,
} from '@udecode/plate';
import { Path } from 'slate';
import { parseNumberWithUnit } from '@decipad/computer';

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
        console.log(op);
        apply(op);

        if (op.type === 'set_selection') {
          return;
        }

        const node = isElement(getNode<MyElement>(editor, op.path))
          ? getNode<MyElement>(editor, op.path)
          : getAboveNode<MyElement>(editor, {
              at: op.path,
              match: isElement,
            })?.[0];
        if (!node) {
          return;
        }

        console.log({ node });

        if (
          op.type === 'set_node' &&
          getNode<MyElement>(editor, op.path)?.type === ELEMENT_SLIDER &&
          'value' in op.newProperties
        ) {
          const widgetEntry = getAboveSliderVariableDef(editor, op.path);
          if (!widgetEntry) {
            return;
          }

          const [widgetNode, widgetPath] = widgetEntry;
          const [, rest] =
            parseNumberWithUnit(getNodeString(widgetNode.children[1])) ?? [];

          const { value } =
            op.newProperties as unknown as Partial<SliderElement>;
          insertText(editor, `${value}${rest ?? ''}`, {
            at: [...widgetPath, 1],
          });
        }

        if (op.type === 'insert_text' && node.type === ELEMENT_EXPRESSION) {
          const widgetEntry = getAboveSliderVariableDef(editor, op.path);
          console.log({ widgetEntry });
          if (!widgetEntry) {
            return;
          }

          const [widgetNode, widgetPath] = widgetEntry;
          const slider = widgetNode.children[2]!;
          const [number] = parseNumberWithUnit(getNodeString(node)) ?? [];
          console.log(getNodeString(node), number, slider.min, slider.max);
          if (
            number != null &&
            Number(slider.min) <= number &&
            number >= Number(slider.max)
          ) {
            setNodes(
              editor,
              { value: `${number}` },
              { at: [...widgetPath, 2] }
            );
          } else {
            setNodes(editor, { value: slider.min }, { at: [...widgetPath, 2] });
          }
        }
      };
    },
  });
