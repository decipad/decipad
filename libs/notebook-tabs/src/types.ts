import type {
  EElement,
  ENode,
  TEditor,
  TNode,
  TNodeEntry,
} from '@udecode/plate';
import { MyEditor, NotebookValue, UserIconKey } from '@decipad/editor-types';
import { Subject } from 'rxjs';
import { ElementObserver } from './ElementObserver';
import { Path } from 'slate';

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
  changeTabIcon: (tabId: string, icon: UserIconKey) => void;
  getTabEditor: (tabId?: string) => MyEditor;
  getTabEditorAt: (tabIndex: number) => MyEditor;
  getAllTabEditors: () => Array<MyEditor>;
  moveTabs: (fromTabId: string, toTabId: string) => void;
}

interface WithoutNormalizingRootEditor {
  withoutNormalizing: (cb: () => void) => void;
}

interface ClearableEditor {
  clearAllInFirstTab: () => void;
}

interface GetAndFindNodeEditor {
  getNode: (path: Path) => ENode<NotebookValue> | null;
  findNodeById: (id: string) => EElement<NotebookValue> | null;
}

interface NormalizableEditor {
  normalizeNode: (entry: TNodeEntry<TNode>) => boolean;
}

type RootEditorExtensions = ObservableRootEditor &
  TabEditable &
  TabSelectable &
  WithoutNormalizingRootEditor &
  GetAndFindNodeEditor &
  ClearableEditor &
  NormalizableEditor;

export type RootEditorController = Pick<
  TEditor<NotebookValue>,
  'selection' | 'children' | 'onChange' | 'apply' | 'id'
> &
  RootEditorExtensions;

export type RootEditorNormalizer = (
  editor: RootEditorController,
  entry: TNodeEntry<TNode>
) => boolean;
