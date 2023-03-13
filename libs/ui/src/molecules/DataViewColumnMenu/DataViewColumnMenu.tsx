import type { SerializedType } from '@decipad/computer';
import { css } from '@emotion/react';
import { capitalize } from 'lodash';
import { FC, useCallback, useState } from 'react';
import { MenuItem, TriggerMenuItem } from '../../atoms';
import { Caret, Code, Trash } from '../../icons';
import { MenuList } from '../MenuList/MenuList';
import { useEventNoEffect } from '../../utils/useEventNoEffect';

export interface DataViewColumnMenuProps {
  type: SerializedType;
  selectedAggregation?: string;
  availableAggregations: Array<string>;
  onAggregationChange: (aggregation: string | undefined) => void;
  onDeleteColumn: () => void;
}

export type Ref = HTMLTableCellElement;

const triggerStyles = css({
  display: 'grid',
  alignItems: 'center',
  width: '16px',
});

export const DataViewColumnMenu: FC<DataViewColumnMenuProps> = ({
  availableAggregations,
  selectedAggregation,
  onAggregationChange,
  onDeleteColumn,
}) => {
  const [menuListOpened, setMenuListOpened] = useState(false);

  const onTriggerClick = useEventNoEffect(
    useCallback(() => {
      setMenuListOpened(!menuListOpened);
    }, [menuListOpened])
  );
  return (
    <MenuList
      root
      dropdown
      open={menuListOpened}
      onChangeOpen={setMenuListOpened}
      trigger={
        <button css={triggerStyles} onClick={onTriggerClick}>
          <Caret color="normal" variant="down" />
        </button>
      }
    >
      <MenuItem onSelect={() => onDeleteColumn()} icon={<Trash />}>
        Remove column
      </MenuItem>
      {availableAggregations.length > 0 ? (
        <MenuList
          itemTrigger={
            <TriggerMenuItem icon={<Code />}>Aggregate</TriggerMenuItem>
          }
        >
          <MenuItem
            onSelect={() => onAggregationChange(undefined)}
            selected={selectedAggregation === undefined}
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
    </MenuList>
  );
};
