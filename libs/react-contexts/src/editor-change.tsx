import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  distinctUntilChanged,
  map,
  Observable,
  debounceTime,
  merge,
} from 'rxjs';
import { dequal } from 'dequal';
import { PlateEditor } from '@udecode/plate';
import { MyValue, useTEditorRef } from '../../editor-types/src';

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

export interface UseEditorChangeOptions {
  debounceTimeMs?: number;
  injectObservable?: Observable<undefined>;
}

export function useEditorChange<T>(
  selector: (editor: PlateEditor<MyValue>) => T,
  { debounceTimeMs = 100, injectObservable }: UseEditorChangeOptions = {}
): T {
  const editor = useTEditorRef();
  const editorChanges = useContext(EditorChangeContext);
  const [state, setState] = useState(selector(editor));

  useEffect(() => {
    const observable = injectObservable
      ? merge(editorChanges, injectObservable)
      : editorChanges;
    const subscription = observable
      .pipe(
        debounceTime(debounceTimeMs),
        map(() => selector(editor)),
        distinctUntilChanged((cur, next) => dequal(cur, next))
      )
      .subscribe(setState);

    return () => {
      subscription.unsubscribe();
    };
  }, [debounceTimeMs, editor, editorChanges, injectObservable, selector]);

  return state;
}

export function useEditorChangeCallback<T>(
  selector: (editor: PlateEditor<MyValue>) => T,
  callback: (v: T) => void,
  options?: UseEditorChangeOptions
) {
  const v = useEditorChange(selector, options);

  useEffect(() => {
    callback(v);
  }, [callback, v]);
}
