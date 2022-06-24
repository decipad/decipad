import { render, screen } from '@testing-library/react';
import { OrderedList } from './OrderedList';

it('renders a list with an item for each child', () => {
  render(
    <OrderedList>
      <div>Item 1</div>
      <div>Item 2</div>
    </OrderedList>
  );
  expect(screen.getByRole('list')).toBeVisible();

  const list = screen.getAllByRole('listitem');
  // eslint-disable-next-line testing-library/prefer-screen-queries
  expect(list).toEqual([
    expect.objectContaining({ textContent: 'Item 1' }),
    expect.objectContaining({ textContent: 'Item 2' }),
  ]);
});
