import { buildType, serializeType } from '@decipad/language';
import { render, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TableColumnActions } from './TableColumnActions';

it('auto-focuses the first button in the menu when mounted', async () => {
  const { getByTitle } = render(<TableColumnActions />);

  expect(document.activeElement).toBe(getByTitle(/type/i).closest('button'));
});

it('some buttons open (auto-focused) submenus', async () => {
  const { getByTitle, getAllByRole } = render(<TableColumnActions />);

  expect(getAllByRole('list').length).toEqual(1);

  const changeTypeButton = getByTitle(/type/i).closest('button')!;

  await act(async () => {
    userEvent.click(changeTypeButton);
  });

  expect(getAllByRole('list').length).toEqual(2);
  expect(document.activeElement).toBe(getByTitle(/number/i).closest('button'));
});

it('some buttons result in onChangeColumnType when clicked', async () => {
  const onChange = jest.fn();

  const { getByTitle } = render(
    <TableColumnActions
      initiallyOpen="change-type"
      onChangeColumnType={onChange}
    />
  );

  const numberType = getByTitle(/number/i).closest('button')!;
  userEvent.click(numberType);

  expect(onChange).toHaveBeenCalledWith(serializeType(buildType.number()));
});
