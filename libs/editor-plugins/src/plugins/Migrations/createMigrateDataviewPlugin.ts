import { ELEMENT_DATA_VIEW } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { dequal } from '@decipad/utils';
import { insertNodes, removeNodes, setNodes } from '@udecode/plate-common';
import { cloneDeep, merge, omit } from 'lodash';
import { createNormalizerPluginFactory } from '../../pluginFactories';

type CellType = {
  kind: 'string' | 'number';
  unit?: Array<{
    unit: string;
    exp: {
      s: string;
      n: string;
      d: string;
      infinite?: boolean;
    };
    multiplier: {
      s: string;
      n: string;
      d: string;
      infinite?: boolean;
    };
    known: boolean;
    baseQuantity: string;
    baseSuperQuantity: string;
  }>;
};

type Node = {
  type: string;
  schema?: string;
  varName?: string;
  id?: string;
  children: Node[];
  cellType?: CellType;
  name?: string;
  text?: string;
  label?: string;
  expandedGroups?: string[];
};

export function migrateDataviewSpecToJun24(old: Partial<Node>): Node {
  const newSpec: Node = {
    ...old,
    schema: 'jun-2024',
    type: old.type || ELEMENT_DATA_VIEW,
    children:
      old.children?.map((child) => {
        if (child.type === 'table-caption') {
          return {
            ...child,
            type: 'data-view-caption',
            children:
              child.children?.map((subChild) => {
                if (subChild.type === 'table-var-name') {
                  return { ...subChild, type: 'data-view-name' };
                }
                return subChild;
              }) || [],
          };
        }
        if (child.type === 'data-view-tr') {
          return {
            ...child,
            children:
              child.children?.map((subChild) => ({
                ...subChild,
                label: subChild.name,
                name: generateRandomId(),
              })) || [],
          };
        }
        return child;
      }) || [],
    varName: generateRandomId(),
    expandedGroups: [],
  };

  return newSpec;
}

function generateRandomId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export const createMigrateDataviewPlugin = createNormalizerPluginFactory({
  name: 'CREATE_MIGRATE_DATAVIEW_PLUGIN',
  elementType: ELEMENT_DATA_VIEW,
  plugin:
    (editor) =>
    ([node, path]) => {
      // function to migrate from original dataview to `jun-2024` version
      if (node.type !== ELEMENT_DATA_VIEW) {
        return false;
      }
      assertElementType(node, ELEMENT_DATA_VIEW);

      if (node.schema === 'jun-2024') return false;

      const newDVNode = migrateDataviewSpecToJun24(node as any);

      if (node.children[0].type !== 'data-view-caption') {
        return () => {
          removeNodes(editor, { at: [...path, 0] });
          insertNodes(editor, newDVNode.children[0], { at: [...path, 0] });
        };
      }

      if (node.children[1].type !== 'data-view-tr') {
        return () => {
          removeNodes(editor, { at: [...path, 1] });
          insertNodes(editor, newDVNode.children[1], { at: [...path, 1] });
        };
      }

      const clonedNode = cloneDeep(omit(node, 'children'));
      const clonedNewDVNode = cloneDeep(omit(newDVNode, 'children'));

      const migratedNode = merge(clonedNode, clonedNewDVNode) as any;

      if (dequal(migratedNode, node)) {
        return false;
      }

      return () => {
        setNodes(editor, omit(migratedNode, 'children'), { at: path });
      };
    },
});
