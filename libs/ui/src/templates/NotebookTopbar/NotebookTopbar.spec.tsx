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
  it('renders the try decipad button for non auth owners', () => {
    const { getByText, queryByText, rerender } = render(
      <NotebookTopbar {...props} permission="ADMIN" />
    );
    expect(queryByText(/try decipad/i)).not.toBeInTheDocument();

    rerender(<NotebookTopbar {...props} permission="WRITE" />);
    expect(getByText(/try decipad/i)).toHaveAttribute(
      'href',
      expect.stringMatching(/early.*access/i)
    );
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
