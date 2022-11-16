import { useTEditorRef } from '@decipad/editor-types';
import { FC, ReactNode, useCallback, useContext } from 'react';
import { SubEditorContext } from './SubEditorContext';
import { SubEditorEventHandler } from './types';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { findNode } from '@udecode/plate';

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

        case 'paste': {
          const blockPath = findNode(editor, {
            at: [],
            match: { id: blockId },
          })?.[1];

          if (blockPath) {
            ev.event.preventDefault();

            // Paste after next block!
            const blockIndex = blockPath[0];
            Transforms.select(editor, {
              anchor: { path: [blockIndex + 1, 0], offset: 0 },
              focus: { path: [blockIndex + 1, 0], offset: 0 },
            });
            ReactEditor.insertData(editor, ev.event.clipboardData);
          }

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
