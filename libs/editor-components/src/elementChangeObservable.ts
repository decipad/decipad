import { AnyElement, ElementKind, MyPlatePlugin } from '@decipad/editor-types';
import { getNode, getNodeString } from '@udecode/plate';
import { Observable, Subject, filter, map } from 'rxjs';

interface ObservableChange {
  text: string;
}

type AllElementsChange = ObservableChange & { elementType: ElementKind };

const allElements$ = new Subject<AllElementsChange>();

export function ElementObserverFactory(
  elementType: ElementKind
): Observable<ObservableChange> {
  const newObservable$ = allElements$.pipe(
    filter((value) => value.elementType === elementType),
    map((value): ObservableChange => ({ text: value.text }))
  );

  return newObservable$;
}

export const createElementChangePlugin = (): MyPlatePlugin => {
  return {
    key: 'ELEMENT_CHANGE_PLUGIN',
    withOverrides: (editor) => {
      const { apply } = editor;

      // eslint-disable-next-line no-param-reassign
      editor.apply = (op) => {
        apply(op);

        if (Array.isArray(op.path) && op.path.length > 0) {
          const node = getNode(editor, [op.path[0]]);
          if (!node) return;
          if (!('type' in node)) return;

          allElements$.next({
            elementType: (node as AnyElement).type,
            text: getNodeString(node),
          });
        }
      };

      return editor;
    },
  };
};
