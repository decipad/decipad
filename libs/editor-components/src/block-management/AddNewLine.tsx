import { MyElement, useMyEditorRef } from '@decipad/editor-types';
import { NewElementLine } from '@decipad/ui';
import {
  findNodePath,
  getPreviousNode,
  insertNodes,
  select,
} from '@udecode/plate-common';
import { FC, useCallback } from 'react';
import { insertSameNodeType } from '../utils';
import { useComputer } from '@decipad/editor-hooks';

type AddNewLineProps = {
  element: MyElement;
};

// why is this so jank?
//
// Content editable will make the cursor appear on the top level of the slate editor,
// and therefore will let the user just click things.
//
// No good. But setting height to 0 is somewhat better I guess.
export const AddNewLine: FC<AddNewLineProps> = ({ element }) => {
  const editor = useMyEditorRef();
  const computer = useComputer();

  const onAdd = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path == null) return;

    const entry = getPreviousNode(editor, {
      at: path,
    });

    const [prevNode] = entry ?? [];

    insertNodes(editor, [insertSameNodeType(prevNode as MyElement, computer)], {
      at: path,
    });

    select(editor, path);
  }, [element, editor, computer]);

  return <NewElementLine onAdd={onAdd} />;
};
