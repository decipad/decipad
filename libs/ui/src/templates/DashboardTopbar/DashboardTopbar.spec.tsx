import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { DashboardTopbar } from './DashboardTopbar';

const props: ComponentProps<typeof DashboardTopbar> = {
  name: 'John Doe',
  email: 'john.doe@example.com',
};

it('renders a level 1 notebook list header', () => {
  const { getByText } = render(<DashboardTopbar {...props} />);
  expect(getByText(/notebooks/i).tagName).toBe('H1');
});

it('renders a button to create a new notebook', () => {
  const handleCreateNotebook = jest.fn();
  const { getByText } = render(
    <DashboardTopbar {...props} onCreateNotebook={handleCreateNotebook} />
  );

  userEvent.click(getByText(/create/i));
  expect(handleCreateNotebook).toHaveBeenCalled();
});
