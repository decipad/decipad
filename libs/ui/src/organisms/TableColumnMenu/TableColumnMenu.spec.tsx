import { fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TableColumnMenu, TableCellType } from './TableColumnMenu';

it('renders trigger icon', () => {
  const { getByText } = render(
    <TableColumnMenu trigger={<button>trigger</button>} type="string" />
  );
  expect(getByText('trigger')).toBeInTheDocument();
});

it('renders menu when clicking the trigger icon', async () => {
  const { getByText, findAllByRole, queryAllByRole } = render(
    <TableColumnMenu trigger={<button>trigger</button>} type="string" />
  );

  expect(await queryAllByRole('menuitem')).toHaveLength(0);

  // Internally the dropdown uses a pointerdown event.
  fireEvent.pointerDown(getByText('trigger'));

  expect(await findAllByRole('menuitem')).not.toHaveLength(0);
});

describe('type', () => {
  const types: [TableCellType, string][] = [
    ['string', 'Text'],
    ['number', 'Number'],
    ['date/time', 'Time'],
    ['date/day', 'Day'],
    ['date/month', 'Month'],
    ['date/year', 'Year'],
  ];

  it.each(types)('selects type %s', async (type, textContent) => {
    const { findByRole, findByText, getByText } = render(
      <TableColumnMenu
        trigger={<button>trigger</button>}
        type={type as TableCellType}
      />
    );

    fireEvent.pointerDown(getByText('trigger'));
    userEvent.click(await findByText(/change type/i));
    userEvent.click(await findByText(/date/i));

    const el = await findByRole(
      (_, element) =>
        element?.getAttribute('role') === 'menuitem' &&
        element?.getAttribute('data-selected') === 'true'
    );
    expect(el).toHaveTextContent(textContent);
  });
});
