import { noop } from '@decipad/utils';
import { LineChart, List, Trash } from 'libs/ui/src/icons';
import { MenuItem } from 'libs/ui/src/shared';
import {
  buttonInMenuStyles,
  chartMenuButtonStyles,
  constMenuMinWidth,
  menuItemWithIconOnEnd,
} from './styles';

interface ColumnActionItemProps {
  columnNames: string[];
  onSelect?: (column: string) => void;
  onDelete?: (column: string) => void;
  testIdPrefix?: string;
}

export const ColumnActionItem = ({
  columnNames,
  onSelect = noop,
  onDelete = noop,
  testIdPrefix = 'column-action-item',
}: ColumnActionItemProps) => {
  return (
    <>
      {columnNames.map((columnNameOption) => (
        <MenuItem
          key={columnNameOption}
          onSelect={(ev) => {
            ev.preventDefault();
            onSelect(columnNameOption);
          }}
          icon={<List />}
          data-testid={`${testIdPrefix}__${columnNameOption}`}
        >
          <div css={menuItemWithIconOnEnd}>
            <div css={constMenuMinWidth}>{columnNameOption} 𝑦</div>
            <div css={chartMenuButtonStyles}>
              <div css={buttonInMenuStyles}>
                <LineChart />
              </div>
              <div
                onClick={(ev) => {
                  ev.preventDefault();
                  onDelete(columnNameOption);
                }}
                css={buttonInMenuStyles}
              >
                <Trash />
              </div>
            </div>
          </div>
        </MenuItem>
      ))}
    </>
  );
};
