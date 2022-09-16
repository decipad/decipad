import { Range } from 'slate';
import { YjsEditor } from '@decipad/slate-yjs';
import { Awareness } from 'y-protocols/awareness';

export interface TCursorEditor extends YjsEditor {
  awareness: Awareness;
  destroy: () => void;
}

export interface CursorData {
  userId: string;
}

export interface Cursor extends Range {
  data: CursorData;
}
