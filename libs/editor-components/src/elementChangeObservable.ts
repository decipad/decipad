import { MyPlatePlugin, MyValue } from '@decipad/editor-types';
import { getNode } from '@udecode/plate';
import { Observable, Subject, filter } from 'rxjs';

const allElements$ = new Subject<MyValue[number]>();

export function ElementObserverFactory<T extends MyValue[number]['type']>(
  elementType: T
): Observable<Extract<MyValue[number], { type: typeof elementType }>> {
  const newObservable$ = allElements$.pipe(
    filter(
      (
        value
      ): value is Extract<MyValue[number], { type: typeof elementType }> =>
        value.type === elementType
    )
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

          allElements$.next(node as MyValue[number]);
        }
      };

      return editor;
    },
  };
};
