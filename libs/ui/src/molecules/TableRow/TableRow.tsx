import { Children, FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { TableData } from '../../atoms';
import { Minus } from '../../icons';
import { table } from '../../styles';
import { cssVar } from '../../primitives';

const tdStyles = css({
  // Each row is as tall as the tallest cell, so our rows are at least this high.
  backgroundColor: cssVar('backgroundColor'),
  minHeight: table.tdMinHeight,
  padding: 0,
});

const buttonStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  width: '100%',
});

const iconWrapperStyles = css({
  height: '20px',
  width: '20px',
});

interface TableRowProps {
  readonly attributes?: PlateComponentAttributes;
  readonly children: ReactNode;
  readonly onRemove?: () => void;
  readonly readOnly?: boolean;
}

export const TableRow = ({
  attributes,
  children,
  onRemove = noop,
  readOnly = false,
}: TableRowProps): ReturnType<FC> => {
  return (
    <tr
      {...attributes}
      css={{
        display: 'grid',
        gridTemplate: table.rowTemplate(
          Children.toArray(children).length,
          readOnly
        ),
      }}
    >
      {children}
      {!readOnly && (
        <td css={tdStyles}>
          <TableData>
            <button css={buttonStyles} onClick={onRemove}>
              <span css={iconWrapperStyles}>
                <Minus />
              </span>
            </button>
          </TableData>
        </td>
      )}
    </tr>
  );
};
