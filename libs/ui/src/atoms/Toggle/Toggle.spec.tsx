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
    const handleClick = jest.fn();
    const { getByRole, getByTestId } = render(<Toggle onClick={handleClick} />);

    const leftPosition = getComputedStyle(getByTestId('circle')).left;
    expect(leftPosition).toBe('2px');

    userEvent.click(getByRole('button'));

    const newPosition = getComputedStyle(getByTestId('circle')).left;
    expect(newPosition).toBe('calc(100% - 16px)');
  });
});
