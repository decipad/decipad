import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import { CreateWorkspaceModal } from './CreateWorkspaceModal';

const props: ComponentProps<typeof CreateWorkspaceModal> = {
  Heading: 'h1',
  closeHref: '',
};

it('cannot create a workspace in its initial state', () => {
  render(<CreateWorkspaceModal {...props} />);
  expect(screen.getByRole('button')).toBeDisabled();
});

it('emits a create event when typings a workspace name and submitting', async () => {
  const handleCreate = jest.fn();
  render(<CreateWorkspaceModal {...props} onCreate={handleCreate} />);

  await userEvent.type(
    screen.getByPlaceholderText(/workspace/i),
    'My Workspace'
  );
  await userEvent.click(screen.getByRole('button'));
  await waitFor(() =>
    expect(handleCreate).toHaveBeenCalledWith('My Workspace')
  );
});

it('disables workspace creation while already submitting', async () => {
  let resolveCreation!: () => void;
  const handleCreate = jest.fn().mockReturnValue(
    new Promise<void>((resolve) => {
      resolveCreation = resolve;
    })
  );
  render(<CreateWorkspaceModal {...props} onCreate={handleCreate} />);

  try {
    await userEvent.type(
      screen.getByPlaceholderText(/workspace/i),
      'My Workspace'
    );
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toBeDisabled();
  } finally {
    await act(async () => {
      resolveCreation();
    });

    await waitFor(() => {
      expect(screen.getByRole('button')).not.toBeDisabled();
    });
  }
});
