import { MyEditor } from '@decipad/editor-types';
import { findNode, isElement } from '@udecode/plate';

function* ancestors(editor: MyEditor, blockId: string): Iterable<string> {
  const entry = findNode(editor, { at: [], match: { id: blockId } });
  if (entry) {
    const [, path] = entry;
    let consumingPath = Array.from(path);
    while (consumingPath.length > 0) {
      consumingPath = consumingPath.slice(0, -1);
      const ancestorEntry = findNode(editor, { at: consumingPath });
      if (ancestorEntry) {
        const [ancestor] = ancestorEntry;
        if (isElement(ancestor)) {
          yield ancestor.id;
        }
      }
    }
  }
}
function* children(editor: MyEditor, blockId: string): Iterable<string> {
  const entry = findNode(editor, { at: [], match: { id: blockId } });
  if (entry) {
    const [node] = entry;
    if (isElement(node)) {
      for (const child of node.children) {
        if (isElement(child)) {
          yield child.id;
          for (const childId of children(editor, child.id)) {
            yield childId;
          }
        }
      }
    }
  }
}

export function* allBlockIds(
  editor: MyEditor,
  blockId: string
): Iterable<string> {
  yield blockId;
  for (const id of ancestors(editor, blockId)) {
    yield id;
  }
  for (const id of children(editor, blockId)) {
    yield id;
  }
}
