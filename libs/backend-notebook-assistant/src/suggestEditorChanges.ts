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
import { Document } from '@decipad/editor-types';
import { diff } from './diff';
import { JSONPatchISOFormatOp } from 'jsondiffpatch';
import stringify from 'json-stringify-safe';

const deltaToSlateOperation = (previous: Document) => {
  const deltaPathToSlatePath = (path: string): TNodeEntry => {
    const pathParts = path.split('/');
    const slatePath: TPath = [];
    let current: TNode | Array<TNode> = previous.children;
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
    const [node, path] = deltaPathToSlatePath(delta.path);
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
        if (isText(node)) {
          return [
            {
              type: 'insert_text',
              path,
              offset: 0,
              text: getNodeString(node),
            },
          ];
        }
        if (isElement(node)) {
          return [{ type: 'insert_node', path, node }];
        }
        break;
      }
      case 'replace': {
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
              text: getNodeString(node),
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
            node: node as TDescendant,
          },
        ];
      }
    }
    throw new TypeError(`Invalid delta ${stringify(delta)}`);
  };
};

export const suggestEditorChanges = (
  oldVersion: Document,
  newVersion: Document
): TOperation[] => {
  const deltas = diff()(oldVersion, newVersion);
  if (!deltas) {
    throw new Error('Could not create a delta from old and new version');
  }
  return deltas.flatMap(deltaToSlateOperation(oldVersion));
};
