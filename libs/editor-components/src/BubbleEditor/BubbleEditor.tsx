import { EditingCodeLine, EditorBubblesContext } from '@decipad/react-contexts';
import React, { PropsWithChildren, useState } from 'react';

type BubbleEditorProps = PropsWithChildren<{}>;

export const BubbleEditor: React.FC<BubbleEditorProps> = ({ children }) => {
  const [codeLine, setCodeLine] = useState<EditingCodeLine>();

  return (
    <EditorBubblesContext.Provider value={{ codeLine, setCodeLine }}>
      {children}
    </EditorBubblesContext.Provider>
  );
};
