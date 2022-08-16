import { createContext, FC, ReactNode, useContext } from 'react';
import type { InjectableExternalData } from '@decipad/computer';

export type ExternalRefs = Map<string, InjectableExternalData>;

export const EditorExternalRefContext = createContext(
  new Map<string, InjectableExternalData>()
);
export const EditorExternalRefProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => (
  <EditorExternalRefContext.Provider value={new Map()}>
    {children}
  </EditorExternalRefContext.Provider>
);

export const useEditorExternalRefContext = (): ExternalRefs =>
  useContext(EditorExternalRefContext);
