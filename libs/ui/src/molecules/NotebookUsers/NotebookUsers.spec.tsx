import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotebookUsers, NotebookUsersProps } from './NotebookUsers';

const props: NotebookUsersProps = {
  users: [
    {
      user: {
        id: '0',
        name: 'John Doe',
      },
      permission: 'WRITE',
    },
    {
      user: {
        id: '1',
        name: 'Blake Doe',
      },
      permission: 'READ',
    },
    {
      user: {
        id: '2',
        name: 'Chris Doe',
      },
      permission: 'ADMIN',
    },
  ],
};

describe('NotebookUsers Molecule', () => {
  it("renders the users' initials", () => {
    const { container } = render(<NotebookUsers {...props} />);

    expect(container).toHaveTextContent('J');
    expect(container).toHaveTextContent('B');
    expect(container).toHaveTextContent('C');
  });

  it("renders the users' names and role inside tooltip", async () => {
    const { findByText, getByText, queryByText } = render(
      <NotebookUsers {...props} />
    );

    expect(await queryByText('Chris Doe')).toBeNull();

    userEvent.hover(getByText('C'));

    expect(await findByText('Chris Doe')).toBeInTheDocument();
    expect(await findByText('Owner')).toBeInTheDocument();
  });
});
