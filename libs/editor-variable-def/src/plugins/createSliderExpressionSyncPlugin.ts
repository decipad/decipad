import { parseNumberWithUnit } from '@decipad/remote-computer';
import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ExpressionElement,
  MyElement,
  SliderElement,
} from '@decipad/editor-types';
import { mutateText, getNodeEntrySafe } from '@decipad/editor-utils';
import {
  TNode,
  getNextNode,
  getNode,
  getNodeString,
  getParentNode,
  getPreviousNode,
  isElement,
  isText,
  setNodes,
} from '@udecode/plate-common';
import { Path } from 'slate';

const isExpression = (n: TNode) =>
  isElement(n) && n.type === ELEMENT_EXPRESSION;
const isSlider = (n: TNode) => isElement(n) && n.type === ELEMENT_SLIDER;

function mockWithoutCapturingUndo(cb: () => void) {
  cb();
}

export const createSliderExpressionSyncPlugin =
  createOverrideApplyPluginFactory({
    name: 'SLIDER_EXPRESSION_SYNC_PLUGIN',
    plugin: (editor, apply) => {
      const withoutCapturingUndo =
        editor.withoutCapturingUndo ?? mockWithoutCapturingUndo;
      console.log(editor);

      // eslint-disable-next-line complexity
      return (op) => {
        apply(op);
        return;
        if (
          op.type !== 'set_node' &&
          op.type !== 'insert_text' &&
          op.type !== 'remove_text'
        ) {
          return;
        }

        const entry = isText(getNode<MyElement>(editor, op.path))
          ? getParentNode<MyElement>(editor, op.path)
          : getNodeEntrySafe(editor, op.path);
        if (!entry) {
          return;
        }

        const [node, path] = entry;
        if (
          op.type === 'set_node' &&
          node.type === ELEMENT_SLIDER &&
          'value' in op.newProperties
        ) {
          const [sliderNode, sliderPath] = entry;
          const expressionEntry = getPreviousNode<ExpressionElement>(editor, {
            at: sliderPath,
            match: (n, p) => isExpression(n) && Path.isSibling(path, p),
          });
          if (!expressionEntry) {
            return;
          }

          const [expressionNode, expressionPath] = expressionEntry;
          const expression = getNodeString(expressionNode);
          const [value, rest, prefix] = parseNumberWithUnit(expression) ?? [];

          if (Number(sliderNode.value) === value) {
            return;
          }

          withoutCapturingUndo(() => {
            mutateText(
              editor,
              expressionPath
            )(`${prefix}${sliderNode.value}${rest ?? expression ?? ''}`);
          });
        }

        if (
          (op.type === 'insert_text' || op.type === 'remove_text') &&
          node.type === ELEMENT_EXPRESSION
        ) {
          const [expressionNode, expressionPath] = entry;
          const sliderEntry = getNextNode<SliderElement>(editor, {
            at: expressionPath,
            match: (n, p) => isSlider(n) && Path.isSibling(path, p),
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

          withoutCapturingUndo(() => {
            setNodes(
              editor,
              { value: value.toString() },
              { at: sliderPath, match: isSlider }
            );
          });
        }
      };
    },
  });
