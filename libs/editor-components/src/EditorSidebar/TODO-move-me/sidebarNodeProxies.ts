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

export const proxyFactories = {
  [ELEMENT_VARIABLE_DEF]: {
    match: { type: ELEMENT_VARIABLE_DEF },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableDefinitionElement) => ({
        variant: node.variant,
      }),
      actions: {
        setVariant: createSetterAction('variant'),
      },
    }),
  },
  [ELEMENT_PARAGRAPH]: {
    match: { type: ELEMENT_PARAGRAPH },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: ParagraphElement) => ({
        text: getNodeString(node),
      }),
      actions: {},
    }),
  },
};

export type NodeProxiesByKey = {
  [key in keyof typeof proxyFactories]: ReturnType<
    typeof proxyFactories[key]['factory']
  >;
};
