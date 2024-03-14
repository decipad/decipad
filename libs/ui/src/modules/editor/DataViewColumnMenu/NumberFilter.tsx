import { Divider, MenuItem, TriggerMenuItem, MenuList } from '../../../shared';
import { Cluster } from '../../../icons';
import { FC, useState } from 'react';
import { DataViewFilter, DataViewNumberOperation } from '@decipad/editor-types';
import { FilterInput } from './FilterInput';
import { DataViewColumnMenuFilterProps } from './DataViewColumnMenuFilter';

export const NumberFilter: FC<DataViewColumnMenuFilterProps> = ({
  subMenuOpened,
  setSubMenuOpened,
  selectedFilter,
  onFilterChange,
}) => {
  const [open, setOpen] = useState(false);
  const filterModes: Record<DataViewNumberOperation, string> = {
    eq: 'Equal',
    ne: 'Not Equal',
    bt: 'Between',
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
