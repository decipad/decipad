import { noop } from '@decipad/utils';
import { List } from 'libs/ui/src/icons';
import { MenuItem } from 'libs/ui/src/shared';
import {
  buttonInMenuStyles,
  chartMenuButtonStyles,
  constMenuMinWidth,
  menuItemWithIconOnEnd,
} from './styles';
import { ColumnActionBaseButton, ColumnActionItemProps } from './types';

export const ColumnActionItem = ({
  columnNames,
  onSelect = noop,
  testIdPrefix = 'column-action-item',
  buttons,
}: ColumnActionItemProps) => {
  const handleClick = (
    event: React.MouseEvent,
    button: ColumnActionBaseButton,
    columnNameOption: string
  ) => {
    event.preventDefault();
    button.onSelect(columnNameOption);
  };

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
              {buttons.map((button, index) => {
                if (button.type === 'simple') {
                  return (
                    <div
                      key={`simple-${index}`}
                      onClick={(event) =>
                        handleClick(event, button, columnNameOption)
                      }
                      css={buttonInMenuStyles}
                    >
                      {button.icon}
                    </div>
                  );
                }
                if (button.type === 'submenu') {
                  throw new Error('to be implemented in the sidebar');
                }
                return null;
              })}
            </div>
          </div>
        </MenuItem>
      ))}
    </>
  );
};
