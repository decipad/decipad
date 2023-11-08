import type { TEditor } from '@udecode/plate';
import type { SharedType } from '../model';
import type { Awareness } from 'y-protocols/awareness';

export interface TYjsEditor extends TEditor {
  editor: TEditor;
  sharedType: SharedType;
  destroy: () => void;
}

export interface TCursorEditor extends TYjsEditor {
  awareness: Awareness;
  destroy: () => void;
}
