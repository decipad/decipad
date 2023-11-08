import { TEditor, TNodeOperation, getNode } from '@udecode/plate';
import * as Y from 'yjs';
import { SyncElement } from '../model';
import { toSlatePath } from '../utils/convert';

/**
 * Translates a Yjs map event into a slate operations.
 *
 * @param event
 */
export default function translateMapEvent(
  editor: TEditor,
  event: Y.YMapEvent<unknown>
): TNodeOperation[] {
  const targetPath = toSlatePath(event.path);
  const targetElement = getNode(editor, targetPath);
  if (!targetElement) return [];
  const targetSyncElement = event.target as SyncElement;

  const keyChanges = Array.from(event.changes.keys.entries());
  const newProperties = Object.fromEntries(
    keyChanges.map(([key, info]) => [
      key,
      info.action === 'delete' ? null : targetSyncElement.get(key),
    ])
  );

  const properties = Object.fromEntries(
    keyChanges.map(([key]) => [
      key,
      (targetElement as unknown as Record<string, unknown>)[key],
    ])
  );

  return [{ type: 'set_node', newProperties, properties, path: targetPath }];
}
