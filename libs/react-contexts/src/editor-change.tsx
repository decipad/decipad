import { createContext, FC, ReactNode, useContext, useEffect } from 'react';
import { Observable } from 'rxjs';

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
export const useEditorChange = (callback: () => void): void => {
  const observable = useContext(EditorChangeContext);
  useEffect(() => {
    const subscription = observable.subscribe(callback);
    return () => {
      subscription.unsubscribe();
    };
  }, [callback, observable]);
};
