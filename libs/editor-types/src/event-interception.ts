import { DragEvent, ClipboardEvent, KeyboardEvent } from 'react';
import type { MyEditor, MyElementEntry } from './nodes';

export type EventInterceptor = (
  editor: MyEditor,
  target: MyElementEntry,
  ev: InterceptableEvent
) => boolean | void;

export type InterceptableEvent =
  | { type: 'paste'; event: ClipboardEvent }
  | { type: 'drop'; event: DragEvent }
  | { type: 'delete-text-start'; event: KeyboardEvent }
  | { type: 'delete-text-end'; event: KeyboardEvent }
  | { type: 'delete-block'; event: KeyboardEvent };
