import { Path } from 'slate';
import { SharedType, SyncNode, SyncElement } from '../types';
import { getChildren } from './get-children';

export const isTree = (node: SyncNode) => !!getChildren(node as SyncElement);

export function getTarget(doc: SharedType, path: Path): SyncNode {
  function iterate(current: SyncNode, idx: number) {
    const children = getChildren(current as SyncElement);

    if (!isTree(current) || !children?.get(idx)) {
      throw new TypeError(
        `path ${path.toString()} does not match doc ${JSON.stringify(doc)}`
      );
    }

    return children.get(idx);
  }

  return path.reduce<SyncNode>(iterate, doc);
}

export function getParentPath(path: Path, level = 1): [number, Path] {
  if (level > path.length) {
    throw new TypeError('requested ancestor is higher than root');
  }

  return [path[path.length - level], path.slice(0, path.length - level)];
}

/**
 * @returns [any, number]
 */
export function getParent(
  doc: SharedType,
  path: Path,
  level = 1
): [SyncNode, number] {
  const [idx, parentPath] = getParentPath(path, level);
  return [getTarget(doc, parentPath), idx];
}
