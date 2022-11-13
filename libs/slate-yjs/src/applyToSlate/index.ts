/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  findNode,
  setSelection,
  TOperation,
  withoutNormalizing,
} from '@udecode/plate';
import * as Y from 'yjs';
import { YjsEditor } from '@decipad/slate-yjs';
import translateArrayEvent from './arrayEvent';
import translateMapEvent from './mapEvent';
import translateTextEvent from './textEvent';

/**
 * Translates a Yjs event into slate editor operations.
 *
 * @param event
 */
export function translateYjsEvent(
  editor: YjsEditor,
  event: Y.YEvent<any>
): TOperation[] {
  if (event instanceof Y.YArrayEvent) {
    return translateArrayEvent(editor, event);
  }

  if (event instanceof Y.YMapEvent) {
    return translateMapEvent(editor, event);
  }

  if (event instanceof Y.YTextEvent) {
    return translateTextEvent(editor, event);
  }

  throw new Error('Unsupported yjs event');
}

/**
 * Applies multiple yjs events to a slate editor.
 */
export function applyYjsEvents(
  editor: YjsEditor,
  events: Y.YEvent<any>[]
): void {
  console.log('-> applyYjsEvents');
  const { selection } = editor;
  withoutNormalizing(editor, () => {
    events.forEach((event) =>
      translateYjsEvent(editor, event).forEach(editor.apply)
    );
    if (selection) {
      const { anchor, focus } = selection;
      for (const point of [anchor, focus]) {
        const node = findNode(editor, { at: point });
        if (!node) {
          setSelection(editor, { anchor: undefined, focus: undefined });
        }
      }
    }
  });
  console.log('<- applyYjsEvents');
}
