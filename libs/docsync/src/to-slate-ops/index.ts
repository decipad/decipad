import { Editor } from 'slate';
import { YEvent, YArrayEvent, YMapEvent, YTextEvent } from 'yjs';
import { ExtendedSlateOperation } from '../types';
import { fromArrayEvent } from './from-array-event';
import { fromMapEvent } from './from-map-event';
import { fromTextEvent } from './from-text-event';

export default function toSlateOps(
  editor: Editor,
  event: YEvent
): ExtendedSlateOperation[] {
  if (event instanceof YArrayEvent) {
    return fromArrayEvent(editor, event);
  }

  if (event instanceof YMapEvent) {
    return fromMapEvent(editor, event);
  }

  if (event instanceof YTextEvent) {
    return fromTextEvent(editor, event);
  }

  throw new Error(`Unsupported event type: ${event}`);
}
