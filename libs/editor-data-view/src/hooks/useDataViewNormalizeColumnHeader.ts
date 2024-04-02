import { DataViewHeader, useMyEditorRef } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { findNodePath, setNodes } from '@udecode/plate-common';
import { useEffect } from 'react';

export const useDataViewNormalizeColumnHeader = (
  tableBlockId: string | undefined,
  element: DataViewHeader
) => {
  const computer = useComputer();
  const editor = useMyEditorRef();

  useEffect(() => {
    if (!tableBlockId) {
      return;
    }
    const sub = computer.getAllColumns$
      .observe(tableBlockId)
      .subscribe((columns) => {
        const columnDef = columns.find(
          (column) => column.blockId === element.name
        );
        console.log('columnDef', columnDef);
        if (!columnDef) {
          return;
        }

        if (columnDef.columnName !== element.label) {
          const path = findNodePath(editor, element);
          if (path) {
            setNodes(
              editor,
              {
                label: columnDef.columnName,
              },
              { at: path }
            );
          }
        }
      });

    return () => {
      sub.unsubscribe();
    };
  }, [computer.getAllColumns$, editor, element, tableBlockId]);
};
