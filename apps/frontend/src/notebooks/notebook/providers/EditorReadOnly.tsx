import { FC, ReactNode, useState, createContext, useContext } from 'react';

export const EditorReadOnly = createContext<[boolean, (mode: boolean) => void]>(
  [false, () => {}]
);

export const EditorReadOnlyProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isReadOnly, setIsReadOnly] = useState(false);

  return (
    <EditorReadOnly.Provider value={[isReadOnly, setIsReadOnly]}>
      {children}
    </EditorReadOnly.Provider>
  );
};

export const useEditorReadOnly = () => useContext(EditorReadOnly);
