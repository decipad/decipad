import { Children, FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { Table } from '..';
import { AddTableRowButton, EditableTableCaption } from '../../molecules';
import { TableColumn } from '../../types';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';

const etStyle = css({
  marginBottom: '8px',
  paddingBottom: '6px',
  width: '100%',
});

interface Column {
  width: number | undefined;
  name: string;
  cellType: TableColumn['cellType'];
}

interface EditorTableProps {
  attributes?: PlateComponentAttributes;
  readOnly?: boolean;
  variableName: string;
  readonly onAddRow?: () => void;
  readonly onChangeCaption?: (newValue: string) => void;
  readonly onDelete?: () => void;
  readonly columns: Column[];
  readonly children: ReactNode;
}

export const EditorTable: FC<EditorTableProps> = ({
  attributes,
  readOnly = false,
  variableName,
  onDelete = noop,
  onAddRow,
  onChangeCaption,
  columns,
  children,
}: EditorTableProps): ReturnType<FC> => {
  const [thead, ...tbody] = Children.toArray(children);
  return (
    <DraggableBlock blockKind="editorTable" onDelete={onDelete}>
      <div {...attributes} css={etStyle}>
        <Table>
          <EditableTableCaption
            value={variableName}
            onChange={onChangeCaption}
            readOnly={readOnly}
          />
          <colgroup>
            {columns.map((column) => (
              <col css={{ width: column.width || '210px' }}></col>
            ))}
          </colgroup>
          <thead>{thead}</thead>
          <tbody>{tbody}</tbody>
          <tfoot contentEditable={false}>
            <AddTableRowButton
              colSpan={columns.length + 1}
              onAddRow={onAddRow}
            />
          </tfoot>
        </Table>
      </div>
    </DraggableBlock>
  );
};
