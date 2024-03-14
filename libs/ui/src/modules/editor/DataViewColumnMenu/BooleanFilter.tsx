import { MenuItem, TriggerMenuItem, MenuList } from '../../../shared';
import { Cluster } from '../../../icons';
import { FC } from 'react';
import { DataViewColumnMenuFilterProps } from './DataViewColumnMenuFilter';

export const BooleanFilter: FC<DataViewColumnMenuFilterProps> = ({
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
        onSelect={(e) => {
          e.preventDefault();
          onFilterChange(undefined);
        }}
        selected={selectedFilter == null}
      >
        No Filter
      </MenuItem>
      <MenuItem
        onSelect={(e) => {
          e.preventDefault();
          onFilterChange({
            operation: 'eq',
            valueOrValues: true,
          });
        }}
        selected={
          selectedFilter?.operation === 'eq' &&
          selectedFilter.valueOrValues === true
        }
      >
        Is True
      </MenuItem>

      <MenuItem
        onSelect={(e) => {
          e.preventDefault();
          onFilterChange({
            operation: 'eq',
            valueOrValues: false,
          });
        }}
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
