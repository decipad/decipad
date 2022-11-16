import { useTEditorRef } from '@decipad/editor-types';
import { FC, ReactNode, useCallback, useContext } from 'react';
import { SubEditorContext } from './SubEditorContext';
import { SubEditorEventHandler } from './types';

export const SubEditorBlockBuddy: FC<{
  blockId: string;
  children: ReactNode;
}> = ({ children }) => {
  const editor = useTEditorRef();
  const parentEventHandler = useContext(SubEditorContext);

  const eventHandler: SubEditorEventHandler = useCallback(
    (ev) => {
      switch (ev.type) {
        case 'undo':
        case 'redo': {
          editor[ev.type]();
          return;
        }

        default: {
          return parentEventHandler(ev);
        }
      }
    },
    [parentEventHandler]
  );

  return (
    <SubEditorContext.Provider value={eventHandler}>
      {children}
    </SubEditorContext.Provider>
  );
};
