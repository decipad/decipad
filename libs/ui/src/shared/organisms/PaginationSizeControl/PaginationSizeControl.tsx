import { assert } from '@decipad/utils';
import { MenuList, PaginationControl } from '../../molecules';
import { MenuItem } from '../../atoms';

type PaginationSizeControlProps = {
  currentPage: number;
  onPageChange: (page: number) => void;

  pageSize: number;
  onChangePageSize: (pageSize: number) => void;

  rowCount: number;
};

export const PaginationSizeControl = ({
  currentPage,
  onPageChange,
  pageSize,
  onChangePageSize,
  rowCount,
}: PaginationSizeControlProps) => {
  assert(pageSize > 0 && rowCount >= 0 && currentPage > 0, 'Invalid props');

  return (
    <div>
      <PaginationControl
        startAt={1}
        maxPages={Math.ceil(rowCount / pageSize)}
        page={currentPage}
        onPageChange={onPageChange}
      />
      <span>
        {rowCount} rows, previewing rows {(currentPage - 1) * pageSize + 1} to{' '}
        {Math.min(currentPage * pageSize, rowCount)}
      </span>
      <MenuList root dropdown trigger={<div>Size: {pageSize}</div>}>
        <MenuItem onSelect={() => onChangePageSize(10)}>10</MenuItem>
        <MenuItem onSelect={() => onChangePageSize(25)}>25</MenuItem>
        <MenuItem onSelect={() => onChangePageSize(50)}>50</MenuItem>
        <MenuItem onSelect={() => onChangePageSize(100)}>100</MenuItem>
      </MenuList>
    </div>
  );
};

