import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
} from 'react';
import {
  catchError,
  distinctUntilChanged,
  EMPTY,
  filter,
  map,
  Observable,
  take,
} from 'rxjs';
import { dequal } from 'dequal';
import type { MyEditor } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { useTPlateEditorRef } from '@decipad/editor-types';

export const EditorChangeContext = createContext<Observable<undefined>>(
  new Observable<undefined>()
);
export const EditorChangeContextProvider: FC<{
  children?: ReactNode;
  changeSubject: Observable<undefined>;
}> = ({ children, changeSubject }) => {
  return (
    <EditorChangeContext.Provider value={changeSubject}>
      {children}
    </EditorChangeContext.Provider>
  );
};
export function useEditorChange<T>(
  callback: (val: T) => void,
  selector: (editor: MyEditor) => T
): void {
  const editor = getDefined(useTPlateEditorRef());
  const observable = useContext(EditorChangeContext);
  useEffect(() => {
    const subscription = observable
      .pipe(
        map(() => selector(editor)),
        distinctUntilChanged(dequal)
      )
      .subscribe(callback);
    return () => {
      subscription.unsubscribe();
    };
  }, [callback, selector, observable, editor]);
}

export function useChangedEditorElement() {
  const editor = getDefined(useTPlateEditorRef());
  const observable = useContext(EditorChangeContext);

  return useCallback(
    <T,>(selector: (e: MyEditor) => T | null, cb: (e: T) => void) => {
      const subscription = observable
        .pipe(
          map(() => selector(editor)),
          catchError(() => {
            subscription.unsubscribe();
            return EMPTY;
          }),
          filter((v): v is Exclude<T, null> => v != null),
          take(1)
        )
        .subscribe(cb);
    },
    [observable, editor]
  );
}
