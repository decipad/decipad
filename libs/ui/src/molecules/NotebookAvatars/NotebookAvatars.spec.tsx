import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react-dom/test-utils';
import { NotebookAvatars, NotebookAvatarsProps } from './NotebookAvatars';

const props: NotebookAvatarsProps = {
  notebook: {} as any,
  usersWithAccess: [
    {
      user: {
        id: '0',
        name: 'John Doe',
        email: 'foo@nar.com',
        onboarded: true,
      },
      permission: 'WRITE',
    },
    {
      user: {
        id: '1',
        name: 'Blake Doe',
        email: 'blake@nar.com',
        onboarded: true,
      },
      permission: 'READ',
    },
    {
      user: {
        id: '2',
        name: 'Chris Doe',
        email: 'chris@nar.com',
      },
      permission: 'ADMIN',
    },
  ],
  isWriter: true,
  allowInvitation: false,
};

describe('NotebookAvatars Molecule', () => {
  it("renders the users' initials", () => {
    const { container } = render(<NotebookAvatars {...props} />);

    expect(container).toHaveTextContent('J');
    expect(container).toHaveTextContent('B');
    expect(container).toHaveTextContent('C');
  });

  it("renders the users' names and role inside tooltip when in writer mode", async () => {
    render(<NotebookAvatars {...props} />);

    expect(screen.queryByText('Chris Doe')).toBeNull();

    await act(async () => {
      userEvent.hover(screen.getByText('Ch'));
    });

    waitFor(() => expect(screen.getByText('Chris Doe')).toBeInTheDocument());
    waitFor(() => expect(screen.getByText('Owner')).toBeInTheDocument());

    await act(async () => {
      userEvent.hover(screen.getByText('Jo'));
    });

    waitFor(() => expect(screen.getByText('Joe Doe')).toBeInTheDocument());
    waitFor(() => expect(screen.getByText('Can Edit')).toBeInTheDocument());

    await act(async () => {
      userEvent.hover(screen.getByText('Bl'));
    });

    waitFor(() => expect(screen.getByText('Blake Doe')).toBeInTheDocument());
    waitFor(() => expect(screen.getByText('View Only')).toBeInTheDocument());
  });
});
