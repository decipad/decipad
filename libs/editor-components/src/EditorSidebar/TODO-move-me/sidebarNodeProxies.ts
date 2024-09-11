import {
  DisplayElement,
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
  MyElement,
  MyNode,
  ResultFormatting,
  VariableDateElement,
  VariableDefinitionElement,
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
import { ProxyFactoryConfig } from './types';
import { convertVariableDefInto } from '@decipad/editor-utils';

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

// Shared
const mapVariableProperties = (node: VariableDefinitionElement) => {
  const [caption] = node.children;
  return {
    name: caption.children[0].text,
    variant: node.variant,
    color: caption.color,
  };
};

const variableActions = {
  setName: (node: VariableDefinitionElement, editor: MyEditor, name: string) =>
    setNodeText(editor, node.children[0], name),
  setVariant: (
    node: VariableDefinitionElement,
    editor: MyEditor,
    variant: VariableDefinitionElement['variant']
  ) => convertVariableDefInto(editor, node)(variant),
  setColor: (
    node: VariableDefinitionElement,
    editor: MyEditor,
    color: string | undefined
  ) => setNodeProperty(editor, node.children[0], 'color', color),
};

// The first proxy factory that matches all selected nodes will be used
export const proxyFactories = [
  {
    key: 'sliderVariable' as const,
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'slider' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableSliderElement) => {
        const [, , slider] = node.children;
        return {
          ...mapVariableProperties(node),
          ...pick(slider, ['max', 'min', 'step']),
        };
      },
      actions: {
        ...variableActions,
        setMax: (node, editor: MyEditor, max: string) =>
          setNodeProperty(editor, node.children[2], 'max', max),
        setMin: (node, editor: MyEditor, min: string) =>
          setNodeProperty(editor, node.children[2], 'min', min),
        setStep: (node, editor: MyEditor, step: string) =>
          setNodeProperty(editor, node.children[2], 'step', step),
      },
    }),
  },
  {
    key: 'expressionVariable' as const,
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'expression' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableExpressionElement) => {
        const [, expression] = node.children;
        return {
          ...mapVariableProperties(node),
          value: expression.children[0].text,
        };
      },
      actions: {
        ...variableActions,
        setValue: (node, editor: MyEditor, value: string) =>
          setNodeText(editor, node.children[1], value),
      },
    }),
  },
  {
    key: 'dateVariable' as const,
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'date' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: (node: VariableDateElement) => {
        const [, expression] = node.children;
        return {
          ...mapVariableProperties(node),
          value: expression.children[0].text,
        };
      },
      actions: {
        ...variableActions,
        setValue: (node, editor: MyEditor, value: string) =>
          setNodeText(editor, node.children[1], value),
      },
    }),
  },
  {
    key: 'dropdownVariable' as const,
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'dropdown' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: mapVariableProperties,
      actions: variableActions,
    }),
  },
  {
    key: 'toggleVariable' as const,
    match: { type: ELEMENT_VARIABLE_DEF, variant: 'toggle' },
    factory: createMultipleNodeProxyFactory({
      mapProperties: mapVariableProperties,
      actions: variableActions,
    }),
  },
  {
    key: 'genericVariable' as const,
    match: { type: ELEMENT_VARIABLE_DEF },
    factory: createMultipleNodeProxyFactory({
      mapProperties: mapVariableProperties,
      actions: variableActions,
    }),
  },
  {
    key: 'result' as const,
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
] satisfies ProxyFactoryConfig<any, any>[];

type MyProxyFactoryConfig = typeof proxyFactories[number];

export type ProxyFactoryKey = MyProxyFactoryConfig['key'];
type ProxyFactoryConfigForKey<K extends ProxyFactoryKey> = Extract<
  MyProxyFactoryConfig,
  { key: K }
>;
export type NodeProxyForKey<K extends ProxyFactoryKey> = ReturnType<
  ProxyFactoryConfigForKey<K>['factory']
>;
