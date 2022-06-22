import { applyCssVars, findParentWithStyle } from '@decipad/dom-test-utils';
import type { TableCellType } from '@decipad/editor-types';
import { mockConsoleWarn } from '@decipad/testutils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { getDateType, getNumberType, getStringType } from '../../utils';
import { TableColumnMenu } from './TableColumnMenu';

const props: ComponentProps<typeof TableColumnMenu> = {
  type: getStringType(),
  trigger: 'trigger',
};

it('renders trigger icon', () => {
  render(<TableColumnMenu {...props} trigger={<button>trigger</button>} />);
  expect(screen.getByText('trigger')).toBeInTheDocument();
});
it('emits a changeOpen event when clicking the trigger', async () => {
  const handleChangeOpen = jest.fn();
  render(
    <TableColumnMenu
      {...props}
      trigger={<button>trigger</button>}
      onChangeOpen={handleChangeOpen}
    />
  );
  expect(screen.getByText('trigger')).toBeInTheDocument();

  await userEvent.click(screen.getByText('trigger'));
  expect(handleChangeOpen).toHaveBeenLastCalledWith(true);
});

it('renders the menu only when open', async () => {
  const { rerender } = render(<TableColumnMenu {...props} />);
  expect(screen.queryAllByRole('menuitem')).toHaveLength(0);

  rerender(<TableColumnMenu {...props} open />);
  expect(await screen.findAllByRole('menuitem')).not.toHaveLength(0);
});

mockConsoleWarn();
let cleanup: undefined | (() => void);
afterEach(() => cleanup?.());

const types: [string, TableCellType, string][] = [
  ['string', getStringType(), 'Text'],
  ['number', getNumberType(), 'Number'],
  ['date time', getDateType('minute'), 'Time'],
  ['date day', getDateType('day'), 'Day'],
  ['date month', getDateType('month'), 'Month'],
  ['date year', getDateType('year'), 'Year'],
];
it.each(types)('highlights selected type %s', async (_, type, textContent) => {
  render(
    <TableColumnMenu trigger={<button>trigger</button>} type={type} open />
  );

  // Open every dropdown level
  await userEvent.click(await screen.findByText(/change type/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.click(await screen.findByText(/date/i), {
    pointerEventsCheck: 0,
  });
  await screen.findByText(/month/i);

  cleanup = await applyCssVars();

  const menuItem = await screen.findByRole(
    (role, element) =>
      role === 'menuitem' && element?.textContent?.includes(textContent)
  );
  const [otherMenuItem] = await screen.findAllByRole(
    (role, element) =>
      role === 'menuitem' &&
      element?.textContent?.includes(textContent) === false
  );

  const { backgroundColor: normalBackgroundColor } = findParentWithStyle(
    otherMenuItem,
    'backgroundColor'
  )!;
  const { backgroundColor } = findParentWithStyle(menuItem, 'backgroundColor')!;
  expect(backgroundColor).not.toEqual(normalBackgroundColor);
});
