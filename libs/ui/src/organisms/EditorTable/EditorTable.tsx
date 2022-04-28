import { icons } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { Children, FC, ReactNode } from 'react';
import { Table } from '..';
import { AddTableRowButton } from '../../molecules';
import { blockAlignment } from '../../styles';
import { TableColumn } from '../../types';
import { AvailableSwatchColor, UserIconKey } from '../../utils';

const etStyle = css({
  maxWidth: blockAlignment.editorTable.desiredWidth,
  margin: 'auto',
  marginBottom: '8px',
  paddingBottom: '6px',
});

const tableIconSizeStyles = css({
  display: 'grid',
  width: '20px',
  height: '20px',
});
interface Column {
  width: number | undefined;
  name: string;
  cellType: TableColumn['cellType'];
}

interface EditorTableProps {
  readonly onAddRow?: () => void;
  readonly saveIcon?: (newIcon: UserIconKey) => void;
  readonly saveColor?: (newColor: AvailableSwatchColor) => void;
  readonly icon?: UserIconKey;
  readonly color: AvailableSwatchColor;
  readonly columns: Column[];
  readonly children?: ReactNode;
}

export const EditorTable: FC<EditorTableProps> = ({
  onAddRow,
  columns,
  children,
  icon = 'Table' as UserIconKey,
  color = 'Catskill' as AvailableSwatchColor,
  saveIcon = noop,
  saveColor = noop,
}: EditorTableProps): ReturnType<FC> => {
  const [caption, thead, ...tbody] = Children.toArray(children);
  const Icon = icons[icon];
  return (
    <div css={etStyle}>
      {caption}
      <Table>
        <thead>{thead}</thead>
        <tbody>{tbody}</tbody>
        <tfoot contentEditable={false}>
          <AddTableRowButton colSpan={columns.length + 1} onAddRow={onAddRow} />
        </tfoot>
      </Table>
    </div>
  );
};
