import { ElementAttributes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import {
  ComponentProps,
  ElementType,
  FC,
  PropsWithChildren,
  useState,
} from 'react';
import { TableColumnMenu } from '..';
import { TableHeader } from '../../atoms';
import { Caret } from '../../icons';
import { getStringType } from '../../utils';

const rightSlotStyles = css({
  // opacity is being set to 1 on hover by the parent
  opacity: 1,
  display: 'grid',
  alignItems: 'center',
  width: '16px',
});

type TableColumnHeaderProps = PropsWithChildren<
  Pick<
    ComponentProps<typeof TableHeader>,
    | 'type'
    | 'draggingOver'
    | 'dropDirection'
    | 'dragSource'
    | 'dropTarget'
    | 'dragPreview'
    | 'draggable'
    | 'onSelectColumn'
    | 'onRemoveColumn'
    | 'onPopulateColumn'
    | 'onAddColRight'
    | 'onAddColLeft'
  > &
    Pick<
      ComponentProps<typeof TableColumnMenu>,
      | 'onChangeColumnType'
      | 'parseUnit'
      | 'isFirst'
      | 'isCategoryDefined'
      | 'categoryNames'
      | 'onCreateCategory'
    > & {
      readonly as?: ElementType;
      readonly empty?: boolean;
      readonly focused?: boolean;
      readonly readOnly?: boolean;
      readonly isForImportedColumn?: boolean;
      readonly attributes?: ElementAttributes;
      readonly error?: string;
      readonly isLiveResult?: boolean;
    }
>;

export const TableColumnHeader: FC<TableColumnHeaderProps> = ({
  onChangeColumnType,
  onRemoveColumn,
  onPopulateColumn,
  onAddColLeft,
  onAddColRight,
  onCreateCategory,
  parseUnit,
  isFirst,
  type = getStringType(),
  readOnly = false,
  isForImportedColumn = false,
  children,
  categoryNames = [],
  isLiveResult = false,
  isCategoryDefined = false,
  error,
  ...props
}) => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  return (
    <TableHeader
      {...props}
      onRemoveColumn={onRemoveColumn}
      onPopulateColumn={onPopulateColumn}
      onAddColLeft={onAddColLeft}
      onAddColRight={onAddColRight}
      isEditable={!readOnly}
      isFirst={isFirst}
      isLiveResult={isLiveResult}
      menu={
        !readOnly && (
          <TableColumnMenu
            trigger={
              <button
                data-testid="table-column-menu-button"
                className="table-caret"
                css={rightSlotStyles}
              >
                <Caret variant="down" />
              </button>
            }
            open={isMenuOpen}
            onChangeOpen={setMenuOpen}
            onChangeColumnType={onChangeColumnType}
            parseUnit={parseUnit}
            isFirst={isFirst}
            isCategoryDefined={isCategoryDefined}
            isForImportedColumn={isForImportedColumn}
            type={type}
            categoryNames={categoryNames}
            onCreateCategory={onCreateCategory}
          />
        )
      }
      highlight={isMenuOpen}
      type={type}
      error={error}
    >
      {children}
    </TableHeader>
  );
};
