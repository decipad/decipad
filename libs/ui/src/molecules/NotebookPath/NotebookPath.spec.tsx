import { render } from '@testing-library/react';
import { NotebookPath } from '..';

describe('Pad Path', () => {
  it('renders the workspace name', () => {
    const { getByText } = render(
      <NotebookPath
        workspaceName="John's Workspace"
        notebookName="Use of funds"
      />
    );

    expect(getByText(/john's workspace/i)).toBeVisible();
  });

  it('renders the pad name', () => {
    const { getByText } = render(
      <NotebookPath
        workspaceName="John's Workspace"
        notebookName="Use of funds"
      />
    );

    expect(getByText(/use of funds/i)).toBeVisible();
  });
});
