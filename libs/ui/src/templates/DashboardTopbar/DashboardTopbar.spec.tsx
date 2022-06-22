import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

import { DashboardTopbar } from './DashboardTopbar';

const props: ComponentProps<typeof DashboardTopbar> = {
  name: 'John Doe',
  email: 'john.doe@example.com',
};

it('renders a level 1 notebook list header', () => {
  render(<DashboardTopbar {...props} />);
  expect(screen.getByText(/notebooks/i).tagName).toBe('H1');
});

it('renders a button to create a new notebook', async () => {
  const handleCreateNotebook = jest.fn();
  render(
    <DashboardTopbar {...props} onCreateNotebook={handleCreateNotebook} />
  );

  await userEvent.click(screen.getByText(/create.+notebook/i));
  expect(handleCreateNotebook).toHaveBeenCalled();
});

it('renders an account menu avatar', () => {
  render(<DashboardTopbar {...props} />);
  expect(screen.getByLabelText(/avatar/i)).toBeVisible();
});
describe('when clicking the account menu avatar', () => {
  it('opens and closes the account menu', async () => {
    render(<DashboardTopbar {...props} />);
    expect(screen.queryByText(/log.*out/i)).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/avatar/i));
    expect(
      screen.getByText(/log.*out/i, { selector: 'nav li button' })
    ).toBeVisible();

    await userEvent.click(screen.getByLabelText(/avatar/i));
    expect(screen.queryByText(/log.*out/i)).not.toBeInTheDocument();
  });
});
