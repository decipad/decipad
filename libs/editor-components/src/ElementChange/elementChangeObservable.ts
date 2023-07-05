import {
  ElementKind,
  MyEditor,
  MyElement,
  MyPlatePlugin,
} from '@decipad/editor-types';
import { getNodeAncestors, isEditor } from '@udecode/plate';
import { Observable, Subject, filter } from 'rxjs';

const allElements$ = new Subject<MyElement>();

const observerPool = new Map<ElementKind, Observable<MyElement>>();

export function ElementObserverFactory<T extends ElementKind>(
  elementType: T
): Observable<Extract<MyElement, { type: typeof elementType }>> {
  if (observerPool.has(elementType)) {
    return observerPool.get(elementType) as Observable<
      Extract<MyElement, { type: typeof elementType }>
    >;
  }

  const newObservable$ = allElements$.pipe(
    filter(
      (value): value is Extract<MyElement, { type: typeof elementType }> =>
        value.type === elementType
    )
  );

  observerPool.set(elementType, newObservable$);

  return newObservable$;
}

export function elementChangeFunction(editor: MyEditor): MyEditor {
  const { apply } = editor;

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
      const ancestorGen = getNodeAncestors(editor, op.path);
      for (const [node] of ancestorGen) {
        if (!isEditor(node)) {
          allElements$.next(node);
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
