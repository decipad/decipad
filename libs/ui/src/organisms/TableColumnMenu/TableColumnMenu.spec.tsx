import { applyCssVars, findParentWithStyle } from '@decipad/dom-test-utils';
import type { TableCellType } from '@decipad/editor-types';
import { mockConsoleWarn } from '@decipad/testutils';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { getDateType, getNumberType, getStringType } from '../../utils';
import { TableColumnMenu } from './TableColumnMenu';

const props: ComponentProps<typeof TableColumnMenu> = {
  type: getStringType(),
  trigger: 'trigger',
};

it('renders trigger icon', () => {
  const { getByText } = render(
    <TableColumnMenu {...props} trigger={<button>trigger</button>} />
  );
  expect(getByText('trigger')).toBeInTheDocument();
});
it('emits a changeOpen event when clicking the trigger', async () => {
  const handleChangeOpen = jest.fn();
  const { getByText } = render(
    <TableColumnMenu
      {...props}
      trigger={<button>trigger</button>}
      onChangeOpen={handleChangeOpen}
    />
  );
  expect(getByText('trigger')).toBeInTheDocument();

  await userEvent.click(getByText('trigger'));
  expect(handleChangeOpen).toHaveBeenLastCalledWith(true);
});

it('renders the menu only when open', async () => {
  const { rerender, findAllByRole, queryAllByRole } = render(
    <TableColumnMenu {...props} />
  );
  expect(queryAllByRole('menuitem')).toHaveLength(0);

  rerender(<TableColumnMenu {...props} open />);
  expect(await findAllByRole('menuitem')).not.toHaveLength(0);
});

it('shows the sub menu', async () => {
  const handleChangeOpen = jest.fn();
  const { findByText, getByText } = render(
    <TableColumnMenu
      {...props}
      trigger={<button>trigger</button>}
      onChangeOpen={handleChangeOpen}
    />
  );
  expect(getByText('trigger')).toBeInTheDocument();

  await userEvent.click(getByText('trigger'));
  await userEvent.click(await findByText(/change type/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.click(await findByText(/date/i), {
    pointerEventsCheck: 0,
  });
  expect(await findByText(/month/i)).toBeInTheDocument();
});

it('only shows 1 submenu at a time (no overlap)', async () => {
  const handleChangeOpen = jest.fn();
  const { findByText, getByText } = render(
    <TableColumnMenu
      {...props}
      trigger={<button>trigger</button>}
      onChangeOpen={handleChangeOpen}
    />
  );
  expect(getByText('trigger')).toBeInTheDocument();

  await userEvent.click(getByText('trigger'));
  await userEvent.click(await findByText(/change type/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.click(await findByText(/date/i), {
    pointerEventsCheck: 0,
  });
  expect(await findByText(/month/i)).toBeInTheDocument();

  await userEvent.click(await findByText(/series/i), {
    pointerEventsCheck: 0,
  });
  expect(await findByText(/month/i)).not.toBeInTheDocument();
  const seriesMenu = getByText(
    (content, element) =>
      element?.tagName.toLowerCase() === 'span' && content.startsWith('Date')
  );
  expect(seriesMenu).toBeInTheDocument();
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
  const { findByRole, findAllByRole, findByText } = render(
    <TableColumnMenu trigger={<button>trigger</button>} type={type} open />
  );

  // Open every dropdown level
  await userEvent.click(await findByText(/change type/i), {
    pointerEventsCheck: 0,
  });
  await userEvent.click(await findByText(/date/i), {
    pointerEventsCheck: 0,
  });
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
