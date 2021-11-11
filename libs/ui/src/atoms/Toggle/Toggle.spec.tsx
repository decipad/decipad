import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toggle } from './Toggle';

describe('Toggle atom', () => {
  it('emits click event', () => {
    const handleClick = jest.fn();
    const { getByRole } = render(<Toggle onClick={handleClick} />);

    userEvent.click(getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });

  it('changes the circle position on click', () => {
    const { getByRole } = render(<Toggle />);

    const leftPosition = getComputedStyle(getByRole('checkbox')).left;

    userEvent.click(getByRole('button'));

    const newPosition = getComputedStyle(getByRole('checkbox')).left;
    expect(newPosition).not.toEqual(leftPosition);
  });
});
