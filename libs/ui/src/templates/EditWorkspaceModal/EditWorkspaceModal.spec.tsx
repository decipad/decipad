import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { EditWorkspaceModal } from './EditWorkspaceModal';

const props: ComponentProps<typeof EditWorkspaceModal> = {
  name: 'Workspace',
  Heading: 'h1',
  closeHref: '',
};

it('prepopulates the rename field with the old name', () => {
  render(<EditWorkspaceModal {...props} name="Example Workspace" />);
  expect(screen.getByPlaceholderText(/renamed/i)).toHaveValue(
    'Example Workspace'
  );
});

it('cannot rename to the old name', () => {
  render(<EditWorkspaceModal {...props} />);
  expect(screen.getByText(/rename/i, { selector: 'button' })).toBeDisabled();
});

it('cannot rename to an empty name', async () => {
  render(<EditWorkspaceModal {...props} />);
  await userEvent.clear(screen.getByPlaceholderText(/renamed/i));
  expect(screen.getByText(/rename/i, { selector: 'button' })).toBeDisabled();
});

it('emits a rename event when typing a new workspace name and submitting', async () => {
  const handleRename = jest.fn();
  render(<EditWorkspaceModal {...props} onRename={handleRename} />);

  await userEvent.type(screen.getByPlaceholderText(/renamed/i), 'new');
  await userEvent.click(screen.getByText(/rename/i, { selector: 'button' }));
  await waitFor(() =>
    expect(handleRename).toHaveBeenCalledWith(expect.stringMatching(/new$/))
  );
});

describe('with allowDelete', () => {
  it('shows a delete button', () => {
    const { rerender } = render(
      <EditWorkspaceModal {...props} allowDelete={false} />
    );
    expect(
      screen.queryByText(/delete/i, { selector: 'button' })
    ).not.toBeInTheDocument();

    rerender(<EditWorkspaceModal {...props} allowDelete />);
    expect(screen.getByText(/delete/i, { selector: 'button' })).toBeVisible();
  });

  it('cannot delete without typing the confirmation prompt', () => {
    render(<EditWorkspaceModal {...props} allowDelete />);
    expect(screen.getByText(/delete/i, { selector: 'button' })).toBeDisabled();
  });

  it('emits a delete event when typing the workspace name into the confirmation prompt and submitting', async () => {
    const handleDelete = jest.fn();
    render(
      <EditWorkspaceModal
        {...props}
        name="The Name"
        onDelete={handleDelete}
        allowDelete
      />
    );

    await userEvent.type(
      screen.getByPlaceholderText(/workspace name/i),
      'The Name'
    );
    await userEvent.click(screen.getByText(/delete/i, { selector: 'button' }));
    await waitFor(() => expect(handleDelete).toHaveBeenCalled());
  });

  it('disables all buttons while deleting', async () => {
    let resolveDeletion!: () => void;
    const handleDelete = jest.fn().mockReturnValue(
      new Promise<void>((resolve) => {
        resolveDeletion = resolve;
      })
    );
    render(
      <EditWorkspaceModal
        {...props}
        name="The Name"
        onDelete={handleDelete}
        allowDelete
      />
    );

    try {
      await userEvent.type(
        screen.getByPlaceholderText(/workspace name/i),
        'The Name'
      );
      await userEvent.click(
        screen.getByText(/delete/i, { selector: 'button' })
      );
      expect(
        screen.getByText(/rename/i, { selector: 'button' })
      ).toBeDisabled();
      expect(
        screen.getByText(/delete/i, { selector: 'button' })
      ).toBeDisabled();
    } finally {
      resolveDeletion();
      await waitFor(() => {
        expect(
          screen.getByText(/delete/i, { selector: 'button' })
        ).not.toBeDisabled();
      });
    }
  });
});
