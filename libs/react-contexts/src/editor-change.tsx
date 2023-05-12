import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Observable } from 'rxjs';
import { PlateEditor } from '@udecode/plate';
import { debounce } from 'lodash';
import { dequal } from 'dequal';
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
  { debounceTimeMs = 100 }: UseEditorChangeOptions = {}
): T {
  const editor = useTEditorRef();
  const editorChanges = useContext(EditorChangeContext);
  const [state, setState] = useState(selector(editor));
  const lastState = useRef<T | undefined>();

  const setStateSafe = useCallback((v: T) => {
    if (!dequal(lastState.current, v)) {
      lastState.current = v;
      setState(v);
    }
  }, []);

  useEffect(() => {
    setStateSafe(selector(editor));
  }, [editor, selector, setStateSafe]);

  const selectorRef = useRef(selector);
  selectorRef.current = selector;
  useEffect(() => {
    const subscriber = debounce(() => {
      const value = selectorRef.current(editor);
      setStateSafe(value);
    }, debounceTimeMs);
    const sub = editorChanges.subscribe(subscriber);

    return () => {
      subscriber.cancel();
      sub.unsubscribe();
    };
  }, [debounceTimeMs, editor, editorChanges, setStateSafe]);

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
