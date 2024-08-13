import {
  ELEMENT_PARAGRAPH,
  ELEMENT_VARIABLE_DEF,
  MyNode,
  ParagraphElement,
  VariableDefinitionElement,
  type MyEditor,
} from '@decipad/editor-types';
import { findNodePath, getNodeString, setNodes } from '@udecode/plate-common';
import { createMultipleNodeProxyFactory } from './createMultipleNodeProxyFactory';

const createSetterAction =
  <N extends MyNode, K extends keyof N>(key: K) =>
  (node: N, editor: MyEditor, value: N[K]) => {
    const path = findNodePath(editor, node);
    if (!path) return;
    setNodes(editor, { [key]: value }, { at: path });
  };

export const proxyFactoriesByType = {
  [ELEMENT_VARIABLE_DEF]: createMultipleNodeProxyFactory({
    mapProperties: (node: VariableDefinitionElement) => ({
      variant: node.variant,
    }),
    actions: {
      setVariant: createSetterAction('variant'),
    },
  }),
  [ELEMENT_PARAGRAPH]: createMultipleNodeProxyFactory({
    mapProperties: (node: ParagraphElement) => ({ text: getNodeString(node) }),
    actions: {},
  }),
};

export type NodeProxiesByType = {
  [key in keyof typeof proxyFactoriesByType]: ReturnType<
    typeof proxyFactoriesByType[key]
  >;
};
