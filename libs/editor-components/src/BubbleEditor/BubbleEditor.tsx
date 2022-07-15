import React, { PropsWithChildren } from 'react';
import { EditorBubblesContext } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';

type BubbleEditorProps = PropsWithChildren<{}>;

export const BubbleEditor: React.FC<BubbleEditorProps> = ({ children }) => {
  return (
    <EditorBubblesContext.Provider value={{ counter: 0, all: { 'randomiddd': '2 + 2' }, editing: 'randomiddd' }}>
      {children}

      <organisms.BubbleEditor />
    </EditorBubblesContext.Provider>
  );
};
