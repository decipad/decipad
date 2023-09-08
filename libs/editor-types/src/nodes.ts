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
} from '@udecode/plate';
import { RefObject } from 'react';
import { UndoManager } from 'yjs';
import { Observable, Subject } from 'rxjs';
import { EventInterceptor } from './event-interception';
import { MyValue } from './value';
import { ElementKind, TabEditorValue } from '.';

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
    { observer: Observable<EditorObserverMessage>; subsribers: number }
  >;
  specificElementObserverPool?: Map<
    string,
    { observer: Observable<EditorObserverMessage>; subsribers: number }
  >;
  changeObserver$?: Subject<EditorObserverMessage>;
}

export type TabEditor = PlateEditor<TabEditorValue> &
  UndoEditor & {
    // Tuple containing: [TabNumber, slate operation].
    SubEditorChanges: Subject<[number, Array<TOperation>]>;
    ParentChanges: Subject<[number, Array<TOperation>]>;
  };

export type MyEditor = PlateEditor<MyValue> & {
  isDragging?: boolean;
  interceptEvent?: EventInterceptor;
  previewRef?: RefObject<HTMLDivElement>;
} & ObserverElements &
  UndoEditor;
export type MyReactEditor = TReactEditor<MyValue>;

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
