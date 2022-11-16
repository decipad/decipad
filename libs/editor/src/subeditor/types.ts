import { MyEditor } from '@decipad/editor-types';
import { SplitNodeOperation } from 'slate';

export type SubEditor = MyEditor & {
  /** Idempotently destroy editor. */
  destroy: () => void;
};

export type SubEditorEvent =
  | { type: 'undo' }
  | { type: 'redo' }
  | SplitNodeOperation;

export type SubEditorEventHandler = (ev: SubEditorEvent) => void;
