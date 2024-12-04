import {
  AnyElement,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_DATA_TAB_CHILDREN,
  ELEMENT_PLOT,
  ELEMENT_STRUCTURED_VARNAME,
} from '@decipad/editor-types';
import { assert } from '@decipad/utils';
import {
  TEditor,
  TNodeEntry,
  TOperation,
  isElement,
  isText,
} from '@udecode/plate-common';
import { omit } from 'lodash';
import { nanoid } from 'nanoid';

type ElementKindToElementGenerator<T extends AnyElement = AnyElement> = {
  [K in T['type']]: T extends { type: K } ? () => T : never;
};

type ElementKindToElement<T extends AnyElement = AnyElement> = {
  [K in T['type']]: T extends { type: K } ? T : never;
};

export const elementKindsToDefaultsGenerator: Partial<ElementKindToElementGenerator> =
  {
    [ELEMENT_DATA_TAB_CHILDREN]: () => {
      return {
        id: nanoid(),
        type: ELEMENT_DATA_TAB_CHILDREN,
        children: [
          {
            id: nanoid(),
            type: ELEMENT_STRUCTURED_VARNAME,
            children: [{ text: '' }],
          },
          {
            id: nanoid(),
            type: ELEMENT_CODE_LINE_V2_CODE,
            children: [{ text: '' }],
          },
        ],
      };
    },
    [ELEMENT_PLOT]: () => {
      return {
        id: nanoid(),
        type: ELEMENT_PLOT,
        children: [{ text: '' }],
        markType: 'line',
        yColumnNames: [],
        yColumnChartTypes: [],
        orientation: 'vertical',
        grid: false,
        startFromZero: false,
        mirrorYAxis: false,
        flipTable: false,
        groupByX: false,
        showDataLabel: false,
        barVariant: 'grouped',
        lineVariant: 'area',
        arcVariant: 'simple',
        schema: 'jun-2024',
      };
    },
  };

export const elementKindsToDefaults: Partial<ElementKindToElement> =
  Object.fromEntries(
    Object.entries(elementKindsToDefaultsGenerator).map(([type, element]) => [
      type,
      element(),
    ])
  );

export const normalizeElement = <T extends AnyElement>(
  type: T['type']
): ((entry: TNodeEntry) => TOperation | undefined) => {
  const defaultElement = elementKindsToDefaults[type];
  if (defaultElement == null) {
    return () => {
      return undefined;
    };
  }

  return ([node, path]) => {
    if (!isElement(node)) {
      return undefined;
    }

    let i = 0;
    for (
      i = 0;
      i < node.children.length && i < defaultElement.children.length;
      i++
    ) {
      const currentNodeChild = node.children[i];
      const defaultNodeChild = defaultElement.children[i];

      if (isText(currentNodeChild) && isText(defaultNodeChild)) {
        // Do nothing if they're both text leafs
        continue;
      }

      assert(isElement(currentNodeChild) && isElement(defaultNodeChild));

      if (currentNodeChild.type === defaultNodeChild.type) {
        continue;
      }

      //
      // Our nodes are incorrect
      // Let's first look to see if it just got shifted along somehow.
      //

      const correctNodeIndex = node.children.findIndex(
        (c) => isElement(c) && c.type === defaultNodeChild.type
      );

      if (correctNodeIndex === -1) {
        // We can't find the node that is suppost to be in this posisition.
        // Let's insert a clean one.

        return {
          type: 'insert_node',
          path: [...path, i],
          node: elementKindsToDefaultsGenerator[type]!().children[i],
        };
      }

      return {
        type: 'move_node',
        path: [...path, correctNodeIndex],
        newPath: [...path, i],
      };
    }

    if (i < defaultElement.children.length) {
      return {
        type: 'insert_node',
        path: [...path, i],
        node: elementKindsToDefaultsGenerator[type]!().children[i],
      };
    }

    if (i < node.children.length) {
      return {
        type: 'remove_node',
        path: [...path, i],
        node: node.children[i],
      };
    }

    for (const [key, value] of Object.entries(
      omit(defaultElement, 'children')
    )) {
      if (!(key in node) || typeof value !== typeof node[key]) {
        // TODO: This doesnt do any deeper validation (such as {} === [])
        return {
          type: 'set_node',
          properties: omit(node, 'children'),
          newProperties: { ...omit(node, 'children'), [key]: value },
          path,
        };
      }

      if (
        typeof value !== 'object' ||
        Array.isArray(value) === Array.isArray(node[key])
      ) {
        continue;
      }

      return {
        type: 'set_node',
        properties: omit(node, 'children'),
        newProperties: { ...omit(node, 'children'), [key]: value },
        path,
      };
    }

    for (const key of Object.keys(omit(node, 'children'))) {
      // as object needed for some reason. Typescript doesn't think this
      // is a valid operation
      if (!(key in (defaultElement as object))) {
        return {
          type: 'set_node',
          properties: omit(node, 'children'),
          newProperties: omit(node, 'children', key),
          path,
        };
      }
    }

    return undefined;
  };
};

const isTesting = !!(
  process.env.JEST_WORKER_ID ?? process.env.VITEST_WORKER_ID
);

export const createNormalizer = <
  T extends AnyElement = AnyElement,
  K extends TEditor = TEditor
>(
  type: T['type']
) => {
  const normalizer = normalizeElement(type);

  return (editor: K) => (entry: TNodeEntry) => {
    const [node] = entry;

    if (!isElement(node) || node.type !== type) {
      return false;
    }

    const operation = normalizer(entry);

    if (operation == null) {
      return false;
    }

    if (isTesting) {
      // eslint-disable-next-line no-console
      console.debug(`General Normalizer for ${type}: ${operation} >>>>>>>>>>>`);
    }

    editor.apply(operation);
    return true;
  };
};
