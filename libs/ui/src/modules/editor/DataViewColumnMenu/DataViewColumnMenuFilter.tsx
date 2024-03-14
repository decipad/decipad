import { Divider, MenuItem, TriggerMenuItem, MenuList } from '../../../shared';
import { Cluster } from '../../../icons';
import { CodeResult } from '../CodeResult/CodeResult';
import { SubMenu, Column } from './DataViewColumnMenu';
import { FC, useMemo, useState } from 'react';
import {
  DataViewDateOperation,
  DataViewFilter,
  DataViewNumberOperation,
  TableCellType,
} from '@decipad/editor-types';
import { FilterInput } from './FilterInput';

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
    const values = new Set(columns?.[columnIndex!].value);
    if (selectedFilter?.operation === 'in') {
      selectedFilter.valueOrValues.forEach((v) => values.add(v));
    }
    return Array.from(values);
  }, [columnIndex, columns, selectedFilter]);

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
          selected={
            (selectedFilter == null || selectedFilter.operation === 'in') &&
            selectedFilter?.valueOrValues.some(
              (v) => v.toString() === value?.toString()
            )
          }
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
  onFilterChange,
}) => {
  const [open, setOpen] = useState(false);
  const filterModes: Record<DataViewNumberOperation, string> = {
    eq: 'Equal',
    ne: 'Not Equal',
    gt: 'Greater than',
    lt: 'Less than',
  };
  const [filterMode] = useState<DataViewNumberOperation | undefined>(
    selectedFilter?.operation as DataViewNumberOperation
  );

  const setFilter = (value: number | undefined) => {
    if (value == null && filterMode == null) {
      onFilterChange(undefined);
    } else {
      onFilterChange({ operation: filterMode!, valueOrValues: value });
    }
  };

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
        itemTrigger={
          <TriggerMenuItem>
            {(filterMode && filterModes[filterMode]) || 'No Filter'}
          </TriggerMenuItem>
        }
      >
        <MenuItem
          onSelect={() => {
            onFilterChange(undefined);
          }}
          selected={filterMode == null}
        >
          No Filter
        </MenuItem>
        {Object.entries(filterModes).map(([operation, label]) => (
          <MenuItem
            key={operation}
            onSelect={() =>
              onFilterChange({
                ...selectedFilter,
                operation: operation as DataViewNumberOperation,
              } as DataViewFilter)
            }
            selected={filterMode === operation}
          >
            {label}
          </MenuItem>
        ))}
      </MenuList>
      {filterMode ? (
        <>
          <Divider />
          <FilterInput
            value={selectedFilter?.valueOrValues as number}
            placeholder=""
            inputType="number"
            onChange={(value) => setFilter(Number(value))}
          />
        </>
      ) : null}
    </MenuList>
  );
};

const DateFilter: FC<DataViewColumnMenuFilterProps> = ({
  subMenuOpened,
  setSubMenuOpened,
  selectedFilter,
  onFilterChange,
}) => {
  const [open, setOpen] = useState(false);
  const filterModes: Record<DataViewDateOperation, string> = {
    eq: 'Equal',
    ne: 'Not Equal',
    bt: 'Between',
  };
  const [filterMode] = useState<DataViewDateOperation | undefined>(
    selectedFilter?.operation as DataViewDateOperation
  );

  const setSingleFilter = (value: string | undefined) => {
    if (value == null || filterMode == null || filterMode === 'bt') {
      return;
    }

    onFilterChange({
      operation: filterMode!,
      valueOrValues: value,
    });
  };

  const setBetweenFilter = (
    value: string | undefined,
    filter: 'from' | 'to'
  ) => {
    if (value == null || filterMode !== 'bt') {
      return;
    }

    const [from, to] = (selectedFilter?.valueOrValues || []) as [
      string,
      string
    ];
    if (filter === 'from') {
      onFilterChange({
        operation: 'bt',
        valueOrValues: [value, to],
      });
    } else {
      onFilterChange({
        operation: 'bt',
        valueOrValues: [from, value],
      });
    }
  };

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
        key="filter-date-type"
        open={open}
        onChangeOpen={setOpen}
        itemTrigger={
          <TriggerMenuItem>
            {(filterMode && filterModes[filterMode]) || 'No Filter'}
          </TriggerMenuItem>
        }
      >
        <MenuItem
          onSelect={() => onFilterChange(undefined)}
          selected={filterMode == null}
        >
          No Filter
        </MenuItem>
        {Object.entries(filterModes).map(([operation, label]) => (
          <MenuItem
            key={operation}
            onSelect={() =>
              onFilterChange({
                operation: operation as DataViewDateOperation,
              } as DataViewFilter)
            }
            selected={filterMode === operation}
          >
            {label}
          </MenuItem>
        ))}
      </MenuList>
      {filterMode !== 'bt' && filterMode != null ? (
        <>
          <Divider />
          <FilterInput
            value={selectedFilter?.valueOrValues as string}
            inputType="date"
            onChange={(value) => setSingleFilter(value)}
          />
        </>
      ) : filterMode === 'bt' ? (
        <>
          <Divider />
          <FilterInput
            value={
              Array.isArray(selectedFilter?.valueOrValues) &&
              selectedFilter.operation === 'bt'
                ? selectedFilter?.valueOrValues.at(0)
                : undefined
            }
            inputType="date"
            onChange={(value) => setBetweenFilter(value, 'from')}
            placeholder="From"
          />
          <FilterInput
            value={
              Array.isArray(selectedFilter?.valueOrValues) &&
              selectedFilter.operation === 'bt'
                ? selectedFilter?.valueOrValues.at(1)
                : undefined
            }
            inputType="date"
            onChange={(value) => setBetweenFilter(value, 'to')}
            placeholder="To"
          />
        </>
      ) : null}
    </MenuList>
  );
};

const BooleanFilter: FC<DataViewColumnMenuFilterProps> = ({
  subMenuOpened,
  setSubMenuOpened,
  selectedFilter,
  onFilterChange,
}) => {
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
        onSelect={() => onFilterChange(undefined)}
        selected={selectedFilter == null}
      >
        No Filter
      </MenuItem>
      <MenuItem
        onSelect={() =>
          onFilterChange({
            operation: 'eq',
            valueOrValues: true,
          })
        }
        selected={
          selectedFilter?.operation === 'eq' &&
          selectedFilter.valueOrValues === true
        }
      >
        Is True
      </MenuItem>

      <MenuItem
        onSelect={() =>
          onFilterChange({
            operation: 'eq',
            valueOrValues: false,
          })
        }
        selected={
          selectedFilter?.operation === 'eq' &&
          selectedFilter.valueOrValues === false
        }
      >
        Is False
      </MenuItem>
    </MenuList>
  );
};

export const DataViewColumnMenuFilter: FC<DataViewColumnMenuFilterProps> = ({
  type,
  columns,
  columnIndex,
  ...props
}) => {
  if (!columns || columnIndex == null || !columns[columnIndex]) {
    return null;
  }

  if (type.kind === 'string') {
    return (
      <StringFilter
        type={type}
        columns={columns}
        columnIndex={columnIndex}
        {...props}
      />
    );
  }

  if (type.kind === 'number') {
    return (
      <NumberFilter
        type={type}
        columns={columns}
        columnIndex={columnIndex}
        {...props}
      />
    );
  }

  if (type.kind === 'date') {
    return (
      <DateFilter
        type={type}
        columns={columns}
        columnIndex={columnIndex}
        {...props}
      />
    );
  }

  if (type.kind === 'boolean') {
    return (
      <BooleanFilter
        type={type}
        columns={columns}
        columnIndex={columnIndex}
        {...props}
      />
    );
  }
  return null;
};
