import { render, screen, waitFor } from '@testing-library/react';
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

  it("renders the users' names and role inside tooltip when in writer mode", async () => {
    render(<NotebookAvatars {...props} />);

    expect(screen.queryByText('Chris Doe')).toBeNull();

    await userEvent.hover(screen.getByText('Ch'));

    waitFor(async () =>
      expect(await screen.findByText('Chris Doe')).toBeInTheDocument()
    );
    waitFor(async () =>
      expect(await screen.findByText('Owner')).toBeInTheDocument()
    );

    await userEvent.hover(screen.getByText('Jo'));

    waitFor(async () =>
      expect(await screen.findByText('Joe Doe')).toBeInTheDocument()
    );
    waitFor(async () =>
      expect(await screen.findByText('Can Edit')).toBeInTheDocument()
    );

    await userEvent.hover(screen.getByText('Bl'));

    waitFor(async () =>
      expect(await screen.findByText('Blake Doe')).toBeInTheDocument()
    );
    waitFor(async () =>
      expect(await screen.findByText('View Only')).toBeInTheDocument()
    );
  });
});
