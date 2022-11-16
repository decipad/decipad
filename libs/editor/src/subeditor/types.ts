import { MyEditor } from '@decipad/editor-types';
import { ClipboardEvent } from 'react';
import { SplitNodeOperation } from 'slate';

export type SubEditor = MyEditor & {
  /** Idempotently destroy editor. */
  destroy: () => void;
};

export type SubEditorEvent =
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'paste'; event: ClipboardEvent }
  | SplitNodeOperation;

export type SubEditorEventHandler = (ev: SubEditorEvent) => void;
