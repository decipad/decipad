import { TEditor } from '@udecode/plate';
import { NotebookValue, UserIconKey } from '@decipad/editor-types';
import { Subject } from 'rxjs';
import { ElementObserver } from './ElementObserver';

interface ObservableRootEditor {
  events: Subject<'new-tab' | 'any-change' | 'remove-tab' | 'undo' | 'redo'>;
  elementObserver: ElementObserver;
}

interface TabSelectable {
  selectTab: (tabIndex: number) => void;
}

interface TabEditable {
  insertTab: (tabId?: string, skipParagraph?: boolean) => string;
  removeTab: (tabId: string) => void;
  renameTab: (tabId: string, name: string) => void;
  toggleShowHideTab: (tabId: string) => void;
  changeTabIcon: (id: string, icon: UserIconKey) => void;
}

interface WithoutNormalizingRootEditor {
  withoutNormalizing: (cb: () => void) => void;
}

interface ClearableEditor {
  clearAllInFirstTab: () => void;
}

type RootEditorExtensions = ObservableRootEditor &
  TabEditable &
  TabSelectable &
  WithoutNormalizingRootEditor &
  ClearableEditor;

export type RootEditor = TEditor<NotebookValue> & RootEditorExtensions;
