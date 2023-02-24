import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it("renders Chris Doe's name and role inside tooltip when in writer mode", async () => {
    render(<NotebookAvatars {...props} />);

    expect(screen.queryByText('Chris Doe')).toBeNull();

    await userEvent.hover(screen.getByText('Ch'));

    act(() => {
      waitFor(() => expect(screen.findByText('Chris Doe')).toBeInTheDocument());
      waitFor(() => expect(screen.findByText('Owner')).toBeInTheDocument());
    });
  });

  it("renders Joe Doe's name and role inside tooltip when in writer mode", async () => {
    render(<NotebookAvatars {...props} />);

    expect(screen.queryByText('Joe Doe')).toBeNull();

    await userEvent.hover(screen.getByText('Jo'));

    act(() => {
      waitFor(() => expect(screen.findByText('Jo Doe')).toBeInTheDocument());
      waitFor(() => expect(screen.findByText('Owner')).toBeInTheDocument());
    });
  });

  it("renders Blake Doe's name and role inside tooltip when in writer mode", async () => {
    render(<NotebookAvatars {...props} />);

    expect(screen.queryByText('Blake Doe')).toBeNull();

    await userEvent.hover(screen.getByText('Bl'));

    act(() => {
      waitFor(() => expect(screen.findByText('Blake Doe')).toBeInTheDocument());
      waitFor(() => expect(screen.findByText('Owner')).toBeInTheDocument());
    });
  });
});
