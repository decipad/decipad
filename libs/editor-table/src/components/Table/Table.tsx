import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import { StyleContextProvider } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { AvailableSwatchColor, UserIconKey } from 'libs/ui/src/utils';
import { useMemo, useState } from 'react';
import { ReactEditor, useSlate } from 'slate-react';
import { useDropColumn, useTableActions } from '../../hooks';

export const Table: PlateComponent = ({ attributes, children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const [deleted, setDeleted] = useState(false);
  const editor = useSlate() as ReactEditor;

  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');

  const { onDelete, onAddRow } = useTableActions(editor, element);

  const tableHeaders = element.children[1].children;

  const [dropColumnIndex, setDropColumnIndex] = useState(-1);

  const [, drop] = useDropColumn(editor, {
    id: element.id,
    dropColumnIndex,
    setDropColumnIndex,
  });

  const columns = useMemo(
    () =>
      tableHeaders.map((th) => ({
        width: th.columnWidth,
        name: th.children[0].text,
        cellType: th.cellType,
      })),
    [tableHeaders]
  );

  return (
    <div {...attributes}>
      {!deleted && (
        <StyleContextProvider
          icon={element.icon}
          color={element.color}
          onIconChange={saveIcon}
          onColorChange={saveColor}
        >
          <DraggableBlock
            element={element}
            blockKind="editorTable"
            onDelete={() => {
              setDeleted(true);
              onDelete();
            }}
          >
            <organisms.EditorTable
              onChangeIcon={saveIcon}
              onChangeColor={saveColor}
              color={element.color as AvailableSwatchColor}
              icon={element.icon as UserIconKey}
              onAddRow={onAddRow}
              columns={columns}
              dropRef={drop}
            >
              {children}
            </organisms.EditorTable>
          </DraggableBlock>
        </StyleContextProvider>
      )}
    </div>
  );
};
