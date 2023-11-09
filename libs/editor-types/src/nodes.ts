import {
  EDescendant,
  EElement,
  EElementEntry,
  EElementOrText,
  EMarks,
  ENode,
  ENodeEntry,
  EText,
  ETextEntry,
  PlateEditor,
  TOperation,
  TReactEditor,
  Value,
  TEditor,
  TNode,
} from '@udecode/plate';
import type { RefObject } from 'react';
import type { UndoManager } from 'yjs';
import type { Observable, Subject } from 'rxjs';
import { Path } from 'slate';
import type { EventInterceptor } from './event-interception';
import type { MyValue } from './value';
import type { ElementKind, NotebookValue } from '.';
import { ElementObserver } from './element-observer';

/**
 * Node
 */

export type MyNode = ENode<MyValue>;
export type MyNodeEntry = ENodeEntry<MyValue>;

/**
 * Editor
 */

export type UndoEditor = {
  undoManager?: UndoManager;
  withoutCapturingUndo?: (cb: () => void) => void;
};

export interface EditorObserverMessage<T extends MyElement = MyElement> {
  opType: TOperation['type'];
  element: T;
}

export interface ObserverElements {
  elementObserverPool?: Map<
    ElementKind,
    { observer: Observable<EditorObserverMessage>; subscribers: number }
  >;
  specificElementObserverPool?: Map<
    string,
    { observer: Observable<EditorObserverMessage>; subscribers: number }
  >;
  changeObserver$?: Subject<EditorObserverMessage>;
}

export type MyGenericEditor<TV extends Value> = PlateEditor<TV> & {
  isDragging?: boolean;
  interceptEvent?: EventInterceptor;
  previewRef?: RefObject<HTMLDivElement>;
} & UndoEditor;

export type MyEditor = MyGenericEditor<MyValue>;
export type MyTabEditor = MyEditor & {
  readonly tabName: string;
};
export type MyReactEditor = TReactEditor<MyValue>;

export type RootEditor = MyGenericEditor<NotebookValue>;

export type MinimalRootEditor = Pick<
  TEditor<NotebookValue>,
  | 'selection'
  | 'children'
  | 'onChange'
  | 'apply'
  | 'id'
  | 'destroy'
  | 'withoutNormalizing'
> & {
  getNode: (path: Path) => TNode | null;
};

interface WithElementObserver {
  observer: ElementObserver;
}

export type MinimalRootEditorWithEventsAndObserver = MinimalRootEditor &
  WithElementObserver & {
    events: Subject<'new-tab' | 'any-change' | 'remove-tab' | 'undo' | 'redo'>;
  };

export type MinimalRootEditorWithEventsAndTabs =
  MinimalRootEditorWithEventsAndObserver & {
    getTabEditor: (tabId?: string) => MyEditor;
    getTabEditorAt: (tabIndex: number) => MyEditor;
  };

/**
 * Element
 */

export type MyElement = EElement<MyValue>;

export type MyElementEntry = EElementEntry<MyValue>;

/**
 * Text
 */

export type MyText = EText<MyValue>;
export type MyTextEntry = ETextEntry<MyValue>;

export type MyElementOrText = EElementOrText<MyValue>;
export type MyDescendant = EDescendant<MyValue>;
export type MyMarks = EMarks<MyValue>;
export type MyMark = keyof MyMarks;
