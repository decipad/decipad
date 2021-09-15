import { Editor, Text, Node } from 'slate';
import { YArrayEvent } from 'yjs';
import invariant from 'tiny-invariant';
import { toSlatePath } from '../utils/to-slate-path';
import { toSlateNode } from '../utils/to-slate-node';
import { ExtendedSlateOperation, SyncNode } from '../types';

export function fromArrayEvent(
  editor: Editor,
  event: YArrayEvent<SyncNode>
): ExtendedSlateOperation[] {
  const targetPath = toSlatePath(event.path);
  const targetElement = Node.get(editor, targetPath);

  invariant(
    !Text.isText(targetElement),
    'Cannot apply array event to text node'
  );

  let offset = 0;
  const ops: ExtendedSlateOperation[] = [];
  const children = Array.from(targetElement.children);

  event.changes.delta.forEach((delta) => {
    if ('retain' in delta) {
      offset += delta.retain ?? 0;
    }

    if ('delete' in delta) {
      const path = [...targetPath, offset];
      children.splice(offset, delta.delete ?? 0).forEach((node) => {
        ops.push({ type: 'remove_node', path, node });
      });
    }

    if ('insert' in delta) {
      invariant(
        Array.isArray(delta.insert),
        `Unexpected array insert content type: expected array, got ${JSON.stringify(
          delta.insert
        )}`
      );

      const toInsert = delta.insert.map(toSlateNode);

      toInsert.forEach((node, i) => {
        ops.push({
          type: 'insert_node',
          path: [...targetPath, offset + i],
          node,
        });
      });

      children.splice(offset, 0, ...toInsert);
      offset += delta.insert.length;
    }
  });

  return ops;
}
