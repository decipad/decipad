import { render } from '@testing-library/react';
import { PermissionType } from '../../organisms/PadUsers/PadUsers';
import { PadTopbar } from './PadTopbar';

describe('Pad Topbar', () => {
  it("doesn't render the sharing button when not admin", () => {
    const { getByTestId } = render(
      <PadTopbar
        workspaceName="John's Workspace"
        padName="my first pad"
        users={[
          {
            user: { id: '1', name: 'john doe' },
            permission: PermissionType.ADMIN,
          },
        ]}
        isAdmin={false}
        link=""
      />
    );
    expect(() => getByTestId('pop-up')).toThrowError();
  });
});
