import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import React, { Children, FC, ReactNode } from 'react';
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
  readonly onChangeIcon?: (newIcon: UserIconKey) => void;
  readonly onChangeColor?: (newColor: AvailableSwatchColor) => void;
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
  onChangeIcon = noop,
  onChangeColor = noop,
}: EditorTableProps): ReturnType<FC> => {
  const [caption, thead, ...tbody] = Children.toArray(children);
  const captionWithStyle = React.cloneElement(caption as JSX.Element, {
    icon,
    color,
    onChangeIcon,
    onChangeColor,
  });
  const tableHeadWithStyle = React.cloneElement(thead as JSX.Element, {
    icon,
    color,
    onChangeIcon,
    onChangeColor,
  });

  return (
    <div css={etStyle}>
      {captionWithStyle}
      <Table>
        <thead>{tableHeadWithStyle}</thead>
        <tbody>{tbody}</tbody>
        <tfoot contentEditable={false}>
          <AddTableRowButton colSpan={columns.length + 1} onAddRow={onAddRow} />
        </tfoot>
      </Table>
    </div>
  );
};
