import { fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { applyCssVars, findParentWithStyle } from '@decipad/dom-test-utils';
import { mockConsoleWarn } from '@decipad/testutils';
import {
  getDateType,
  getNumberType,
  getStringType,
  TableCellType,
} from '../../lib/table';
import { TableColumnMenu } from './TableColumnMenu';

it('renders trigger icon', () => {
  const { getByText } = render(
    <TableColumnMenu
      trigger={<button>trigger</button>}
      type={getStringType()}
    />
  );
  expect(getByText('trigger')).toBeInTheDocument();
});

it('renders menu when clicking the trigger icon', async () => {
  const { getByText, findAllByRole, queryAllByRole } = render(
    <TableColumnMenu
      trigger={<button>trigger</button>}
      type={getStringType()}
    />
  );

  expect(queryAllByRole('menuitem')).toHaveLength(0);

  // Internally the dropdown uses a pointerdown event.
  fireEvent.pointerDown(getByText('trigger'));

  expect(await findAllByRole('menuitem')).not.toHaveLength(0);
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
  const { findByRole, findAllByRole, findByText, getByText } = render(
    <TableColumnMenu trigger={<button>trigger</button>} type={type} />
  );

  // Open every dropdown level
  fireEvent.pointerDown(getByText('trigger'));
  userEvent.click(await findByText(/change type/i));
  userEvent.click(await findByText(/date/i));
  await findByText(/month/i);

  cleanup = await applyCssVars();

  const menuItem = await findByRole(
    (role, element) =>
      role === 'menuitem' && element?.textContent?.includes(textContent)
  );
  const [otherMenuItem] = await findAllByRole(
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
