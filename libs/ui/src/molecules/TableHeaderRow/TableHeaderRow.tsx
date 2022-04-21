import { css } from '@emotion/react';
import { Children, FC, ReactNode } from 'react';
import { isElement } from 'react-is';
import { noop } from '@decipad/utils';
import { Create } from '../../icons';
import { TableHeader } from '../../atoms';
import { EditableTableHeader } from '../../organisms';
import { table } from '../../styles';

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

interface TableHeaderRowProps {
  readonly children: ReactNode;
  readonly actionsColumn?: boolean;
  readonly onAddColumn?: () => void;
  readonly readOnly?: boolean;
}

export const TableHeaderRow = ({
  children,
  actionsColumn = true,
  onAddColumn = noop,
  readOnly = false,
}: TableHeaderRowProps): ReturnType<FC> => {
  return (
    <tr
      css={{
        display: 'grid',
        gridTemplate: table.rowTemplate(
          Children.toArray(children).length,
          actionsColumn
        ),
      }}
    >
      {Children.map(children, (child) => {
        if (child == null) {
          return null;
        }
        if (
          isElement(child) &&
          (child.type === TableHeader || child.type === EditableTableHeader)
        ) {
          return child;
        }
        console.error(
          'Received child that is not a table header component',
          child
        );
        throw new Error('Expected all children to be table header components');
      })}
      {actionsColumn && (
        <TableHeader>
          {!readOnly && (
            <button css={buttonStyles} onClick={onAddColumn}>
              <span css={iconWrapperStyles}>
                <Create />
              </span>
            </button>
          )}
        </TableHeader>
      )}
    </tr>
  );
};
