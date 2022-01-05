import { render } from '@testing-library/react';
import { ComponentProps } from 'react';
import { NotebookTopbar } from './NotebookTopbar';

const props: ComponentProps<typeof NotebookTopbar> = {
  workspaceHref: '/workspaces/johndoespad',
  workspaceName: "John's Workspace",
  notebookName: 'My first notebook',
  usersWithAccess: [
    {
      user: { id: '1', name: 'John Doe' },
      permission: 'ADMIN',
    },
  ],
  link: '',
};

describe('Notebook Topbar', () => {
  it('renders button to the early access form when user has only read permission', () => {
    const { getByText, queryByText, rerender } = render(
      <NotebookTopbar {...props} permission="WRITE" />
    );
    expect(queryByText(/try decipad/i)).not.toBeInTheDocument();

    rerender(<NotebookTopbar {...props} permission="READ" />);
    expect(getByText(/try decipad/i)).toHaveAttribute(
      'href',
      expect.stringMatching(/early.*access/i)
    );
  });

  it('renders button back to workspace only for edit permission users', () => {
    const { getByText, queryByText, rerender } = render(
      <NotebookTopbar {...props} permission="READ" />
    );
    expect(queryByText(/duplicate notebook/i)).not.toBeInTheDocument();

    rerender(<NotebookTopbar {...props} permission="WRITE" />);
    expect(getByText(/duplicate notebook/i)).toHaveAttribute('href', '/');
  });

  it('renders the share button only when admin', () => {
    const { getByText, queryByText, rerender } = render(
      <NotebookTopbar {...props} permission="WRITE" />
    );
    expect(queryByText(/share/i)).not.toBeInTheDocument();

    rerender(<NotebookTopbar {...props} permission="ADMIN" />);
    expect(getByText(/share/i)).toBeVisible();
  });
});
