import { css } from '@emotion/react';
import capitalize from 'lodash.capitalize';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { Divider, MenuItem, TriggerMenuItem, MenuList } from '../../../shared';
import { Aggregate, Caret, Cluster, Trash } from '../../../icons';
import { cssVar } from '../../../primitives';
import { useEventNoEffect } from '../../../utils/useEventNoEffect';
import { DataViewFilter, TableCellType } from '@decipad/editor-types';
import { Result, SerializedType } from '@decipad/language-types';
import { CodeResult } from '../CodeResult/CodeResult';

interface Rounding {
  id: string;
  name: string;
}

interface Column {
  name: string;
  blockId?: string;
  type: SerializedType;
  value: Result.Result<'materialized-column'>['value'];
}

export interface DataViewColumnMenuProps {
  type: TableCellType;
  selectedAggregation?: string;
  availableAggregations: Array<string>;
  availableRoundings: Array<Rounding>;
  selectedRounding?: string;
  onAggregationChange: (aggregation: string | undefined) => void;
  onRoundingChange: (aggregation: string | undefined) => void;
  onDeleteColumn: () => void;
  columnName?: string;
  columns: Column[] | undefined;
  columnIndex: number | undefined;
  onFilterChange: (filter: DataViewFilter | undefined) => void;
  selectedFilter?: DataViewFilter;
}

export type Ref = HTMLTableCellElement;

const triggerStyles = css({
  display: 'grid',
  alignItems: 'center',
  width: '16px',
});

type SubMenu = 'aggregate' | 'round' | 'filter';

export const DataViewColumnMenu: FC<DataViewColumnMenuProps> = ({
  availableAggregations,
  selectedAggregation,
  onAggregationChange,
  availableRoundings,
  selectedRounding,
  onRoundingChange,
  onDeleteColumn,
  columnName,
  columns,
  columnIndex,
  onFilterChange,
  selectedFilter,
  type,
}) => {
  const [rootMenuListOpened, setRootMenuListOpened] = useState(false);

  const onTriggerClick = useEventNoEffect(
    useCallback(() => {
      setRootMenuListOpened(!rootMenuListOpened);
    }, [rootMenuListOpened])
  );

  const [subMenuOpened, setSubMenuOpened] = useState<SubMenu | false>(false);

  useEffect(() => {
    if (!rootMenuListOpened && subMenuOpened) {
      setSubMenuOpened(false);
    }
  }, [rootMenuListOpened, subMenuOpened]);

  const filterValues = useMemo(() => {
    const values = new Set(selectedFilter?.valueOrValues);
    if (type.kind === 'string') {
      columns?.[columnIndex!].value.forEach((value) => {
        if (value) {
          values.add(value.toString());
        }
      });
    }
    return Array.from(values);
  }, [columnIndex, columns, selectedFilter?.valueOrValues, type.kind]);

  const setFilter = (value: string) => {
    if (
      type.kind === 'string' &&
      (selectedFilter?.operation === 'in' || selectedFilter == null)
    ) {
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

  return (
    <MenuList
      root
      dropdown
      open={rootMenuListOpened}
      onChangeOpen={setRootMenuListOpened}
      trigger={
        <button
          css={triggerStyles}
          onClick={onTriggerClick}
          data-testid={`data-view-options-menu-${columnName}`}
        >
          <Caret color="normal" variant="down" />
        </button>
      }
    >
      {availableAggregations.length > 0 ? (
        <MenuList
          key="aggregate"
          open={subMenuOpened === 'aggregate'}
          onChangeOpen={(open) => {
            if (open) {
              setSubMenuOpened('aggregate');
            }
          }}
          itemTrigger={
            <TriggerMenuItem icon={<Aggregate />}>Aggregate</TriggerMenuItem>
          }
        >
          <MenuItem
            onSelect={() => onAggregationChange(undefined)}
            selected={selectedAggregation == null}
          >
            None
          </MenuItem>
          {availableAggregations.map((availableAggregation, index) => {
            return (
              <MenuItem
                onSelect={() => onAggregationChange(availableAggregation)}
                selected={availableAggregation === selectedAggregation}
                key={index}
              >
                {capitalize(availableAggregation)}
              </MenuItem>
            );
          })}
        </MenuList>
      ) : null}
      {availableRoundings.length > 0 ? (
        <MenuList
          key="round"
          open={subMenuOpened === 'round'}
          onChangeOpen={(open) => {
            if (open) {
              setSubMenuOpened('round');
            }
          }}
          itemTrigger={
            <TriggerMenuItem icon={<Cluster />}>Cluster</TriggerMenuItem>
          }
        >
          <MenuItem
            onSelect={() => onRoundingChange(undefined)}
            selected={selectedRounding == null}
          >
            None
          </MenuItem>
          {availableRoundings.map((availableRounding) => {
            return (
              <MenuItem
                onSelect={() => onRoundingChange(availableRounding.id)}
                selected={availableRounding.id === selectedRounding}
                key={availableRounding.id}
              >
                {availableRounding.name}
              </MenuItem>
            );
          })}
        </MenuList>
      ) : null}

      {columnIndex != null && columns?.[columnIndex] ? (
        <MenuList
          key="filter"
          open={subMenuOpened === 'filter'}
          onChangeOpen={(open) => {
            if (open) {
              setSubMenuOpened('filter');
            }
          }}
          itemTrigger={
            <TriggerMenuItem icon={<Cluster />}>Filter</TriggerMenuItem>
          }
        >
          <MenuItem
            onSelect={() => onFilterChange(undefined)}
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
      ) : null}

      <div role="presentation" css={hrStyles}>
        <Divider />
      </div>
      <MenuItem onSelect={onDeleteColumn} icon={<Trash />}>
        Remove column
      </MenuItem>
    </MenuList>
  );
};

const hrStyles = css({
  textOverflow: 'ellipsis',
  hr: {
    boxShadow: `0 0 0 0.5px ${cssVar('borderSubdued')}`,
  },
});
