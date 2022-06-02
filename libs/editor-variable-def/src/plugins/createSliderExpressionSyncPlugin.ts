import { createOverrideApplyPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
  MyElement,
} from '@decipad/editor-types';
import {
  getNode,
  getNodeString,
  getParentNode,
  isElement,
  setNodes,
} from '@udecode/plate';
import { parseNumberWithUnit } from 'libs/computer/src/computer/parseNumberWithUnit';

console.log('yo?');
export const createSliderExpressionSyncPlugin =
  createOverrideApplyPluginFactory({
    name: 'SLIDER_EXPRESSION_SYNC_PLUGIN',
    plugin: (editor, apply) => {
      console.log('hello');
      return (op) => {
        if (
          op.type === 'set_node' &&
          getNode<MyElement>(editor, op.path)?.type === ELEMENT_SLIDER &&
          'value' in op.newProperties
        ) {
          const { value } = op.newProperties;
          const [parentNode, parentPath] = getParentNode(
            editor,
            op.path /* , {
            match: (n) => isElement(n) && n.type === ELEMENT_VARIABLE_DEF,
          } */
          );

          const [, rest] =
            parseNumberWithUnit(getNodeString(parentNode.children[1])) ?? [];

          setNodes(
            editor,
            { children: [`${value}${rest}`] },
            { at: [...parentPath, 1] }
          );
        }

        apply(op);
      };
    },
  });
