import {
  Divider,
  MenuItem,
  TriggerMenuItem,
  MenuList,
  SelectItems,
} from '../../../shared';
import { Cluster } from '../../../icons';
import { CodeResult } from '../CodeResult/CodeResult';
import { SubMenu, Column } from './DataViewColumnMenu';
import { FC, useMemo, useState } from 'react';
import { DataViewFilter, TableCellType } from '@decipad/editor-types';

type DataViewColumnMenuFilterProps = {
  subMenuOpened: SubMenu | false;
  setSubMenuOpened: (subMenu: SubMenu | false) => void;
  selectedFilter?: DataViewFilter;
  type: TableCellType;
  columns: Column[] | undefined;
  columnIndex: number | undefined;
  onFilterChange: (filter: DataViewFilter | undefined) => void;
};

const StringFilter: FC<DataViewColumnMenuFilterProps> = ({
  subMenuOpened,
  setSubMenuOpened,
  selectedFilter,
  columns,
  columnIndex,
  type,
  onFilterChange,
}) => {
  const setFilter = (value: string | undefined) => {
    if (!value) {
      onFilterChange(undefined);
    } else if (selectedFilter?.operation === 'in' || selectedFilter == null) {
      const remove = selectedFilter?.valueOrValues.some(
        (v) => v.toString() === value
      );
      if (remove) {
        onFilterChange({
          operation: 'in',
          valueOrValues:
            selectedFilter?.valueOrValues?.filter(
              (v) => v.toString() !== value.toString()
            ) || [],
        });
      } else {
        onFilterChange({
          operation: 'in',
          valueOrValues: selectedFilter?.valueOrValues?.concat(value) || [
            value,
          ],
        });
      }
    }
  };

  const filterValues = useMemo(() => {
    const values = new Set(selectedFilter?.valueOrValues);
    columns?.[columnIndex!].value.forEach((value) => {
      if (value) {
        values.add(value.toString());
      }
    });
    return Array.from(values);
  }, [columnIndex, columns, selectedFilter?.valueOrValues]);

  return (
    <MenuList
      key="filter"
      open={subMenuOpened === 'filter'}
      onChangeOpen={(open) => {
        if (open) {
          setSubMenuOpened('filter');
        }
      }}
      itemTrigger={<TriggerMenuItem icon={<Cluster />}>Filter</TriggerMenuItem>}
    >
      <MenuItem
        onSelect={() => setFilter(undefined)}
        selected={selectedFilter == null}
      >
        No Filter
      </MenuItem>
      <Divider />
      {filterValues.map((value, index) => (
        <MenuItem
          key={`filter-${index}`}
          onSelect={() => setFilter(value?.toString()!)}
          selected={selectedFilter?.valueOrValues.some(
            (v) => v.toString() === value?.toString()
          )}
        >
          <CodeResult value={value} type={type as any} />
        </MenuItem>
      ))}
    </MenuList>
  );
};

const NumberFilter: FC<DataViewColumnMenuFilterProps> = ({
  subMenuOpened,
  setSubMenuOpened,
  selectedFilter,
  type,
  columns,
  columnIndex,
}) => {
  const groups = useMemo<Array<SelectItems>>(
    () => [
      { item: 'No Filter', blockId: 'no-filter' },
      { item: 'Greater than', blockId: 'greater-than' },
      { item: 'Less than', blockId: 'less-than' },
      { item: 'Between', blockId: 'between' },
    ],
    []
  );

  const [open, setOpen] = useState(false);

  return (
    <MenuList
      key="filter"
      open={subMenuOpened === 'filter'}
      onChangeOpen={(o) => {
        if (o) {
          setSubMenuOpened('filter');
        }
      }}
      itemTrigger={<TriggerMenuItem icon={<Cluster />}>Filter</TriggerMenuItem>}
    >
      <MenuList
        key="filter-number-type"
        open={open}
        onChangeOpen={setOpen}
        itemTrigger={<TriggerMenuItem>No Filter</TriggerMenuItem>}
      >
        <MenuItem>No Filter</MenuItem>
        <MenuItem>Equal</MenuItem>
        <MenuItem>Not Equal</MenuItem>
        <MenuItem>Greater than</MenuItem>
        <MenuItem>Less than</MenuItem>
        <MenuItem>Between</MenuItem>
      </MenuList>
      <Divider />
    </MenuList>
  );
};

export const DataViewColumnMenuFilter: FC<DataViewColumnMenuFilterProps> = ({
  subMenuOpened,
  setSubMenuOpened,
  selectedFilter,
  type,
  columns,
  columnIndex,
  onFilterChange,
}) => {
  if (!columns || columnIndex == null || !columns[columnIndex]) {
    return null;
  }

  if (type.kind === 'string') {
    return (
      <StringFilter
        subMenuOpened={subMenuOpened}
        setSubMenuOpened={setSubMenuOpened}
        selectedFilter={selectedFilter}
        type={type}
        columns={columns}
        columnIndex={columnIndex}
        onFilterChange={onFilterChange}
      />
    );
  }

  if (type.kind === 'number') {
    return (
      <NumberFilter
        subMenuOpened={subMenuOpened}
        setSubMenuOpened={setSubMenuOpened}
        selectedFilter={selectedFilter}
        type={type}
        columns={columns}
        columnIndex={columnIndex}
        onFilterChange={onFilterChange}
      />
    );
  }
  return null;
};
