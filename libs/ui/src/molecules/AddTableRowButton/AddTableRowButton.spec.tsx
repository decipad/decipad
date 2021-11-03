import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AddTableRowButton } from './AddTableRowButton';
import { noop } from '../../utils';

it('renders the text', () => {
  const { getByText } = render(
    <table>
      <AddTableRowButton colSpan={1} onAddRow={noop} />
    </table>
  );

  expect(getByText('Add row')).toBeVisible();
});

describe('onAddRow prop', () => {
  it('gets called when the button is clicked', () => {
    const onAddRow = jest.fn();
    const { getByText } = render(
      <table>
        <AddTableRowButton colSpan={1} onAddRow={onAddRow} />
      </table>
    );

    userEvent.click(getByText('Add row'));

    expect(onAddRow).toHaveBeenCalledTimes(1);
  });
});
