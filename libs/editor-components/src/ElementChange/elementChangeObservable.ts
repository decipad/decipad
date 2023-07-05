import {
  ElementKind,
  MyEditor,
  MyElement,
  MyPlatePlugin,
} from '@decipad/editor-types';
import { getNode, getNodeAncestors, isEditor } from '@udecode/plate';
import { Observable, Subject, filter } from 'rxjs';

export function ElementObserverFactory<T extends ElementKind>(
  editor: MyEditor,
  elementType: T
): Observable<Extract<MyElement, { type: typeof elementType }>> | undefined {
  if (editor.observerPool?.has(elementType)) {
    return editor.observerPool?.get(elementType) as Observable<
      Extract<MyElement, { type: typeof elementType }>
    >;
  }

  const newObservable$ = editor.changeObserver$?.pipe(
    filter(
      (value): value is Extract<MyElement, { type: typeof elementType }> =>
        value.type === elementType
    )
  );

  if (!newObservable$) return undefined;

  editor.observerPool?.set(elementType, newObservable$);

  return newObservable$;
}

export function elementChangeFunction(editor: MyEditor): MyEditor {
  const { apply } = editor;
  if (!editor.changeObserver$) {
    // eslint-disable-next-line no-param-reassign
    editor.changeObserver$ = new Subject<MyElement>();
  }

  if (!editor.observerPool) {
    // eslint-disable-next-line no-param-reassign
    editor.observerPool = new Map<ElementKind, Observable<MyElement>>();
  }

  // eslint-disable-next-line no-param-reassign
  editor.apply = (op) => {
    apply(op);

    if (
      Array.isArray(op.path) &&
      op.path.length > 0 &&
      (op.type === 'insert_text' ||
        op.type === 'remove_text' ||
        op.type === 'set_node')
    ) {
      const ancestorGen = Array.from(getNodeAncestors(editor, op.path));

      if (op.type === 'set_node') {
        const node = getNode<MyElement>(editor, op.path);
        if (node) {
          ancestorGen.push([node, op.path]);
        }
      }

      for (const [node] of ancestorGen) {
        if (!isEditor(node)) {
          editor.changeObserver$?.next(node);
        }
      }
    }
  };

  return editor;
}

export const createElementChangePlugin = (): MyPlatePlugin => {
  return {
    key: 'ELEMENT_CHANGE_PLUGIN',
    withOverrides: elementChangeFunction,
  };
};
