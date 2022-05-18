import { createContext, FC, ReactNode, useContext, useEffect } from 'react';
import { distinctUntilChanged, map, Observable } from 'rxjs';
import { dequal } from 'dequal';
import { MyEditor, useTEditorRef } from '@decipad/editor-types';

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
  const editor = useTEditorRef();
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
