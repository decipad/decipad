import { css } from '@emotion/react';
import capitalize from 'lodash.capitalize';
import { FC, useCallback, useEffect, useState } from 'react';
import { Divider, MenuItem, TriggerMenuItem, MenuList } from '../../../shared';
import { Aggregate, Caret, Cluster, Trash } from '../../../icons';
import { cssVar } from '../../../primitives';
import { useEventNoEffect } from '../../../utils/useEventNoEffect';
import { TableCellType } from '@decipad/editor-types';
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

      {columnIndex && columns?.[columnIndex] && (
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
          <MenuItem>No Filter</MenuItem>
          <Divider />
          {columns[columnIndex].value.map((value, index) => (
            <MenuItem key={index}>
              <CodeResult value={value} type={type as any} />
            </MenuItem>
          ))}
        </MenuList>
      )}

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
