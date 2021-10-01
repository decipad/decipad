import { buildType, serializeType } from '@decipad/language';
import { render, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TableColumnActions } from './TableColumnActions';

it('auto-focuses the first button in the menu when mounted', async () => {
  const { getByTitle } = render(<TableColumnActions />);
  expect(getByTitle(/type/i).closest('button')).toHaveFocus();
});

it('opens and closes (auto-focused) submenus', async () => {
  const { getByTitle, getAllByRole } = render(<TableColumnActions />);
  expect(getAllByRole('list').length).toEqual(1);

  await act(async () => {
    userEvent.click(getByTitle(/type/i));
  });
  expect(getAllByRole('list').length).toEqual(2);
  expect(getByTitle(/number/i).closest('button')).toHaveFocus();

  await act(async () => {
    userEvent.click(getByTitle(/type/i));
  });
  expect(getAllByRole('list').length).toEqual(1);
});

it('some buttons result in onChangeColumnType when clicked', async () => {
  const onChange = jest.fn();
  const { getByTitle } = render(
    <TableColumnActions onChangeColumnType={onChange} />
  );
  await act(async () => {
    userEvent.click(getByTitle(/type/i));
  });

  userEvent.click(getByTitle(/number/i));
  expect(onChange).toHaveBeenCalledWith(serializeType(buildType.number()));
});
