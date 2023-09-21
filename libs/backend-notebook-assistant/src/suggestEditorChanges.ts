import {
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
import { Document, createTPlateEditor } from '@decipad/editor-types';
import { diff } from './diff';
import { noop } from '@decipad/utils';

const MAX_DEPTH = 10;

const isNotEmptyString = (s: string) => s.length > 0;

const deltaToSlateOperation = (
  previous: Document,
  delta: JSONPatchISOFormatOp
): TOperation[] => {
  const deltaToSlatePath = (path: string): TNodeEntry => {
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

  // const getNode = (path: Path): TNode | Document => {
  //   let current: TNode | Document = previous;
  //   for (const pathPoint of path) {
  //     current = current.children[pathPoint];
  //   }
  //   return current;
  // };

  // const getParent = (path: Path): TNodeEntry => {
  //   const parentPath = path.slice(0, -1);
  //   return [getNode(parentPath) as TNode, parentPath];
  // };

  const [node, path] = deltaToSlatePath(delta.path);
  switch (delta.op) {
    case 'remove': {
      if (isText(node)) {
        return [];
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
            type: 'insert_text',
            path,
            offset: 0,
            text: getNodeString(node),
          },
        ];
      }
      return [
        {
          type: 'set_node',
          path,
          node,
          properties: node,
          newProperties: delta.value,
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

export const suggestEditorChanges = (
  oldVersion: Document,
  newVersion: Document,
  depth = 0
): TOperation[] => {
  const ops = diff()(oldVersion, newVersion);
  if (!ops) {
    throw new Error('Could not create a delta from old and new version');
  }
  if (!ops.length) {
    return [];
  }
  if (depth === MAX_DEPTH) {
    throw new Error('Maximum depth of suggestEditorChanges reached');
  }
  // we need to apply one diff at a time so that the paths match the current state after individual application
  const editor = createTPlateEditor();
  editor.children = oldVersion.children;
  editor.normalize = noop; // prevent normalisation
  let applied = false;
  const appliedOps = [];
  while (!applied && ops.length > 0) {
    const op = ops.shift();
    if (!op) {
      continue;
    }
    const slateOps = deltaToSlateOperation(oldVersion, op);
    for (const slateOp of slateOps) {
      if (!slateOp) {
        continue;
      }
      editor.apply(slateOp);
      appliedOps.push(slateOp);
      applied = true;
    }
  }
  return appliedOps.concat(
    suggestEditorChanges({ children: editor.children }, newVersion, depth + 1)
  );
};
