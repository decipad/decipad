import {
  DisplayElement,
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
  MyElement,
  MyNode,
  ResultFormatting,
  VariableDateElement,
  VariableExpressionElement,
  VariableSliderElement,
} from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from './createMultipleNodeProxyFactory';
import { pick as lodashPick } from 'lodash';
import {
  findNodePath,
  replaceNodeChildren,
  setNodes,
} from '@udecode/plate-common';

// Lodash's pick function returns a Partial<T> by default, which isn't useful
const pick = lodashPick as <T, U extends (keyof T)[]>(
  obj: T,
  props: U
) => Pick<T, U[number]>;

const setNodeProperty = <N extends MyNode, K extends keyof N>(
  editor: MyEditor,
  node: N,
  key: K,
  value: unknown extends N[K] ? never : N[K]
) => {
  const path = findNodePath(editor, node);
  if (!path) return;
  setNodes(editor, { [key]: value }, { at: path });
};

const setNodeText = (editor: MyEditor, node: MyElement, text: string) => {
  const path = findNodePath(editor, node);
  if (!path) return;
  replaceNodeChildren(editor, {
    at: path,
    nodes: [{ text }],
  });
};

export const proxyFactories = {
  sliderVariable: {
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'slider' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableSliderElement) => {
        const [caption, , slider] = node.children;
        return {
          name: caption.children[0].text,
          color: caption.color,
          ...pick(slider, ['max', 'min', 'step']),
        };
      },
      actions: {
        setName: (node, editor: MyEditor, name: string) =>
          setNodeText(editor, node.children[0], name),
        setMax: (node, editor: MyEditor, max: string) =>
          setNodeProperty(editor, node.children[2], 'max', max),
        setMin: (node, editor: MyEditor, min: string) =>
          setNodeProperty(editor, node.children[2], 'min', min),
        setStep: (node, editor: MyEditor, step: string) =>
          setNodeProperty(editor, node.children[2], 'step', step),
        setColor: (node, editor: MyEditor, color: string | undefined) =>
          setNodeProperty(editor, node.children[0], 'color', color),
      },
    }),
  },
  expressionVariable: {
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'expression' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableExpressionElement) => {
        const [caption, expression] = node.children;
        return {
          name: caption.children[0].text,
          value: expression.children[0].text,
          color: caption.color,
        };
      },
      actions: {
        setName: (node, editor: MyEditor, name: string) =>
          setNodeText(editor, node.children[0], name),
        setValue: (node, editor: MyEditor, value: string) =>
          setNodeText(editor, node.children[1], value),
        setColor: (node, editor: MyEditor, color: string | undefined) =>
          setNodeProperty(editor, node.children[0], 'color', color),
      },
    }),
  },
  dateVariable: {
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'date' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableDateElement) => {
        const [caption, expression] = node.children;
        return {
          name: caption.children[0].text,
          value: expression.children[0].text,
          color: caption.color,
        };
      },
      actions: {
        setName: (node, editor: MyEditor, name: string) =>
          setNodeText(editor, node.children[0], name),
        setValue: (node, editor: MyEditor, value: string) =>
          setNodeText(editor, node.children[1], value),
        setColor: (node, editor: MyEditor, color: string | undefined) =>
          setNodeProperty(editor, node.children[0], 'color', color),
      },
    }),
  },
  dropdownVariable: {
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'dropdown' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableDateElement) => {
        const [caption] = node.children;
        return {
          name: caption.children[0].text,
          color: caption.color,
        };
      },
      actions: {
        setName: (node, editor: MyEditor, name: string) =>
          setNodeText(editor, node.children[0], name),
        setColor: (node, editor: MyEditor, color: string | undefined) =>
          setNodeProperty(editor, node.children[0], 'color', color),
      },
    }),
  },
  toggleVariable: {
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'toggle' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableDateElement) => {
        const [caption] = node.children;
        return {
          name: caption.children[0].text,
          color: caption.color,
        };
      },
      actions: {
        setName: (node, editor: MyEditor, name: string) =>
          setNodeText(editor, node.children[0], name),
        setColor: (node, editor: MyEditor, color: string | undefined) =>
          setNodeProperty(editor, node.children[0], 'color', color),
      },
    }),
  },
  result: {
    match: { type: ELEMENT_DISPLAY },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: DisplayElement) => ({
        formatting: node.formatting,
      }),
      actions: {
        setFormatting: (node, editor: MyEditor, formatting: ResultFormatting) =>
          setNodeProperty(editor, node, 'formatting', formatting),
      },
    }),
  },
};

export type NodeProxiesByKey = {
  [key in keyof typeof proxyFactories]: ReturnType<
    typeof proxyFactories[key]['factory']
  >;
};
