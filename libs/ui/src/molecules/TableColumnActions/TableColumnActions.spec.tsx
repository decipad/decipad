import { buildType, serializeType } from '@decipad/language';
import { render, act } from '@testing-library/react';

import { TableColumnActions } from './TableColumnActions';

it('auto-focuses the first button in the menu when mounted', async () => {
  const { getByTestId } = render(<TableColumnActions />);

  expect(document.activeElement).toBe(getByTestId('change-type-button'));
});

it('some buttons open (auto-focused) submenus', async () => {
  const { getByTestId, getAllByRole } = render(<TableColumnActions />);

  expect(getAllByRole('list').length).toEqual(1);

  const changeTypeButton = getByTestId('change-type-button');

  await act(async () => {
    changeTypeButton.click();
  });

  expect(getAllByRole('list').length).toEqual(2);
  expect(document.activeElement).toBe(getByTestId('change-type-to-number'));
});

it('some buttons result in onChangeColumnType when clicked', async () => {
  const onChange = jest.fn();

  const { getByTestId } = render(
    <TableColumnActions
      initiallyOpen="change-type"
      onChangeColumnType={onChange}
    />
  );

  const numberType = getByTestId('change-type-to-number');
  numberType.click();

  expect(onChange).toHaveBeenCalledWith(serializeType(buildType.number()));
});
