import { Computer } from '@decipad/computer';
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

function migrateDataviewSpecToJun24(old: Partial<Node>): Node {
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
            children: child.children || [],
          };
        }
        return child;
      }) || [],
    expandedGroups: [],
  };

  return newSpec;
}

export const createMigrateDataviewPlugin = (computer: Computer) =>
  createNormalizerPluginFactory({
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

        for (const [index, th] of node.children[1].children.entries()) {
          const previousVarName = th.name;
          const exprRefColumnId = computer.getVarBlockId(previousVarName);
          // maybe already an id? if not an id, we need to address the bug
          // if this happens the block will crash (we want that)
          if (exprRefColumnId == null) continue;
          return () => {
            setNodes(
              editor,
              {
                ...th,
                name: exprRefColumnId,
                label: previousVarName,
              },
              { at: [...path, 1, index] }
            );
          };
        }

        const clonedNode = cloneDeep(omit(node, 'children'));
        const clonedNewDVNode = cloneDeep(omit(newDVNode, 'children'));

        const migratedNode = merge(clonedNode, clonedNewDVNode) as any;

        if (dequal(migratedNode, node)) {
          return false;
        }

        const exprRefDataView = computer.getVarBlockId(migratedNode.varName);
        if (exprRefDataView != null) migratedNode.varName = exprRefDataView;

        return () => {
          setNodes(editor, omit(migratedNode, 'children'), { at: path });
        };
      },
  });
