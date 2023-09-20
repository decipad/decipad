import {
  TDescendant,
  TNode,
  TNodeEntry,
  TOperation,
  TPath,
  getNodeString,
  isElement,
  isNode,
  isText,
} from '@udecode/plate';
import { JSONPatchISOFormatOp } from 'jsondiffpatch';
import stringify from 'json-stringify-safe';
import { Document } from '@decipad/editor-types';
import { diff } from './diff';

const isNotEmptyString = (s: string) => s.length > 0;

const deltaToSlateOperation = (previous: Document) => {
  const deltaToSlatePath = (path: JSONPatchISOFormatOp['path']): TNodeEntry => {
    const pathParts = path.split('/').filter(isNotEmptyString);
    const slatePath: TPath = [];
    let current: TNode | Array<TNode> | Document = previous;
    for (const pathPart of pathParts) {
      if (pathPart === 'children') {
        if (!isElement(current)) {
          throw new TypeError(
            `tried to access children of invalid element ${stringify(current)}`
          );
        }
        current = current.children;
        continue;
      }
      const pathIndex = parseInt(pathPart, 10);
      if (Number.isNaN(pathIndex)) {
        throw new TypeError(`invalid path component ${pathPart}`);
      }
      if (!Array.isArray(current)) {
        throw new TypeError();
      }
      current = current[pathIndex];
      slatePath.push(pathIndex);
    }
    if (!isNode(current)) {
      throw new TypeError(
        `path ends in non-node element ${stringify(current)}`
      );
    }
    return [current, slatePath];
  };

  return (delta: JSONPatchISOFormatOp): TOperation[] => {
    const [node, path] = deltaToSlatePath(delta.path);
    switch (delta.op) {
      case 'remove': {
        if (isText(node)) {
          return [
            {
              type: 'remove_text',
              path,
              offset: 0,
              text: getNodeString(node),
            },
          ];
        }
        if (isElement(node)) {
          return [{ type: 'remove_node', path, node }];
        }
        break;
      }
      case 'add': {
        if (!isNode(delta.value)) {
          throw new Error(`Delta value is not node: ${stringify(delta.value)}`);
        }
        if (isText(delta.value)) {
          return [
            {
              type: 'insert_text',
              path,
              offset: 0,
              text: getNodeString(delta.value),
            },
          ];
        }
        if (isElement(delta.value)) {
          return [{ type: 'insert_node', path, node: delta.value }];
        }
        break;
      }
      case 'replace': {
        if (!isNode(delta.value)) {
          throw new Error(`Delta value is not node: ${stringify(delta.value)}`);
        }
        if (isText(node)) {
          return [
            {
              type: 'remove_text',
              path,
              offset: 0,
              text: getNodeString(node),
            },
            {
              type: 'insert_text',
              path,
              offset: 0,
              text: getNodeString(delta.value),
            },
          ];
        }
        return [
          {
            type: 'remove_node',
            path,
            node: node as TDescendant,
          },
          {
            type: 'insert_node',
            path,
            node: delta.value as TDescendant,
          },
        ];
      }
      case 'move': {
        const [, fromPath] = deltaToSlatePath(delta.from);
        return [{ type: 'move_node', path: fromPath, newPath: path }];
      }
    }
    throw new TypeError(`Invalid delta ${stringify(delta)}`);
  };
};

export const suggestEditorChanges = (
  oldVersion: Document,
  newVersion: Document
): TOperation[] => {
  const ops = diff()(oldVersion, newVersion);
  if (!ops) {
    throw new Error('Could not create a delta from old and new version');
  }
  return ops.flatMap(deltaToSlateOperation(oldVersion));
};
