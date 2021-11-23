import { useEditorRef, PlatePluginComponent } from '@udecode/plate';
import { useCallback } from 'react';
import { Node, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

import { TableData } from '../../utils/tableTypes';
import { TableInner } from './TableInner';

interface TableNode {
  tableData: TableData;
}

export const Table: PlatePluginComponent = (props) => {
  const editor = useEditorRef();

  const onChange = useCallback(
    (newValue: TableData) => {
      const at = ReactEditor.findPath(editor, props as Node);

      Transforms.setNodes(editor, { tableData: newValue } as Partial<Node>, {
        at,
      });
    },
    [editor, props]
  );

  const value = (props as TableNode).tableData;

  // IMPORTANT NOTE: do not remove the children elements from rendering.
  // Even though they're one element with an empty text property, their absence triggers
  // an uncaught exception in slate-react.
  return (
    <div contentEditable={false}>
      {props.children}
      <TableInner value={value} onChange={onChange} />
    </div>
  );
};
