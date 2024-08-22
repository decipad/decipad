import { EditorController } from '@decipad/notebook-tabs';
import { noop } from '@decipad/utils';
import { createContext, FC, ReactNode, useCallback } from 'react';

export interface BlockActions {
  onDelete: (blockId: string) => void;
  onComment: (blockId: string) => void;
  onMoveToTab: (blockId: string, tabId: string) => void;
}

export const BlockActionsContext = createContext<BlockActions>({
  onDelete: noop,
  onComment: noop,
  onMoveToTab: noop,
});

export const BlockActionsProvider: FC<{
  children: ReactNode;
  controller: EditorController;
}> = ({ children }) => {
  const onDelete = useCallback<BlockActions['onDelete']>((blockId) => {}, []);

  const onComment = useCallback<BlockActions['onComment']>((blockId) => {}, []);

  const onMoveToTab = useCallback<BlockActions['onMoveToTab']>((blockId) => {},
  []);

  return (
    <BlockActionsContext.Provider>{children}</BlockActionsContext.Provider>
  );
};
