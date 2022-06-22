import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { EmptyWorkspaceCta } from './EmptyWorkspaceCta';

it('renders a heading at given level', () => {
  render(<EmptyWorkspaceCta Heading="h1" />);
  expect(screen.getByRole('heading').tagName).toBe('H1');
});

it('renders a button to create a new notebook', async () => {
  const handleCreateNotebook = jest.fn();
  render(
    <EmptyWorkspaceCta Heading="h1" onCreateNotebook={handleCreateNotebook} />
  );

  await userEvent.click(screen.getByText(/create/i));
  expect(handleCreateNotebook).toHaveBeenCalled();
});
