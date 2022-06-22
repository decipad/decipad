import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BlockDragHandle } from './BlockDragHandle';

it('shows a tooltip when focussing the handle', async () => {
  render(<BlockDragHandle />);
  await waitFor(() => {
    expect(screen.queryByText(/for options/i)).not.toBeInTheDocument();
  });

  await userEvent.hover(screen.getByTitle(/handle/i));
  expect(await screen.findByText(/for options/i)).toBeInTheDocument();

  await userEvent.unhover(screen.getByTitle(/handle/i));
  await waitFor(() => {
    expect(screen.queryByText(/for options/i)).not.toBeInTheDocument();
  });
});

it('emits a changeMenuOpen event when clicking the handle', async () => {
  const handleChangeMenuOpen = jest.fn();
  render(<BlockDragHandle onChangeMenuOpen={handleChangeMenuOpen} />);

  await userEvent.click(screen.getByTitle(/handle/i));
  expect(handleChangeMenuOpen).toHaveBeenLastCalledWith(true);
});

describe('when the menu is open', () => {
  it('renders the menu items', () => {
    const { rerender } = render(<BlockDragHandle />);
    expect(screen.queryAllByRole('menuitem')).toHaveLength(0);

    rerender(<BlockDragHandle menuOpen />);
    expect(screen.queryAllByRole('menuitem')).not.toHaveLength(0);
  });

  it('emits delete events', async () => {
    const handleDelete = jest.fn();
    render(<BlockDragHandle menuOpen onDelete={handleDelete} />);

    await userEvent.click(screen.getByTitle(/del/i));
    expect(handleDelete).toHaveBeenCalled();
  });
});
