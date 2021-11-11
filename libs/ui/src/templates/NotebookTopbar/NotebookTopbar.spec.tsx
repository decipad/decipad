import { render } from '@testing-library/react';
import { NotebookTopbar } from './NotebookTopbar';

describe('Pad Topbar', () => {
  it("doesn't render the sharing button when not admin", () => {
    const { getByTestId } = render(
      <NotebookTopbar
        workspaceName="John's Workspace"
        notebookName="my first pad"
        users={[
          {
            user: { id: '1', name: 'john doe' },
            permission: 'ADMIN',
          },
        ]}
        isAdmin={false}
        link=""
      />
    );
    expect(() => getByTestId('pop-up')).toThrowError();
  });
});
