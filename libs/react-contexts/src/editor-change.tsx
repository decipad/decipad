import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  distinctUntilChanged,
  map,
  Observable,
  concat,
  debounceTime,
  of,
  merge,
} from 'rxjs';
import { dequal } from 'dequal';
import { PlateEditor, usePlateEditorRef } from '@udecode/plate';
import { getDefined } from '@decipad/utils';
import type { MyValue } from '../../editor-types/src';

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

interface UseEditorChangeOptions {
  debounceTimeMs?: number;
  injectObservable?: Observable<undefined>;
}

export function useEditorChange<T>(
  callback: (val: T) => void,
  selector: (editor: PlateEditor<MyValue>) => T,
  { debounceTimeMs = 100, injectObservable }: UseEditorChangeOptions = {}
): void {
  const editor = getDefined(usePlateEditorRef<MyValue>());
  const editorChanges = useContext(EditorChangeContext);

  useEffect(() => {
    const editorChanges$ = concat(of(undefined), editorChanges);
    const observable = injectObservable
      ? merge(editorChanges$, injectObservable)
      : editorChanges$;
    const subscription = observable
      .pipe(
        debounceTime(debounceTimeMs),
        map(() => selector(editor)),
        distinctUntilChanged(dequal)
      )
      .subscribe(callback);

    return () => {
      subscription.unsubscribe();
    };
  }, [
    callback,
    selector,
    editor,
    debounceTimeMs,
    injectObservable,
    editorChanges,
  ]);
}

export function useEditorChangeState<T>(
  selector: Parameters<typeof useEditorChange<T>>[1],
  initialState: T,
  options: Parameters<typeof useEditorChange<T>>[2] = {}
) {
  const [value, setValue] = useState<T>(initialState);
  useEditorChange<T>(
    useCallback<Parameters<typeof useEditorChange<T>>[0]>(
      (newValue) => {
        if (!dequal(value, newValue)) {
          setValue(newValue);
        }
      },
      [value]
    ),
    selector,
    options
  );

  return value;
}
