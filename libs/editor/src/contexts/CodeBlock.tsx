import { createContext, FC, useContext } from 'react';
import { AnyObject } from 'immer/dist/internal';
import { ELEMENT_CODE_BLOCK, TElement } from '@udecode/plate';

export type CodeBlockContextValue = TElement<AnyObject>;

const CodeBlockContext = createContext<CodeBlockContextValue>({
  children: [],
  type: ELEMENT_CODE_BLOCK,
});

export const CodeBlockContextProvider: FC<{ element: TElement<AnyObject> }> = ({
  children,
  element,
}) => {
  return (
    <CodeBlockContext.Provider value={element}>
      {children}
    </CodeBlockContext.Provider>
  );
};

export const useCodeBlock = (): TElement<AnyObject> =>
  useContext(CodeBlockContext);
