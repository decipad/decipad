import { ImportElementSource } from '@decipad/editor-types';
import { createContext, FC, ReactNode, useContext } from 'react';

export interface PastedLinkUserInteraction {
  url: string;
  source: ImportElementSource | undefined;
}

export interface UserInteractions {
  pastedLink?: PastedLinkUserInteraction;
}

export const EditorUserInteractionsContext = createContext<UserInteractions>(
  {}
);
export const EditorUserInteractionsProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => (
  <EditorUserInteractionsContext.Provider value={{}}>
    {children}
  </EditorUserInteractionsContext.Provider>
);
export const useEditorUserInteractions = (): UserInteractions =>
  useContext(EditorUserInteractionsContext);
