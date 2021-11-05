import { render } from '@testing-library/react';
import { PadUsers, PermissionType } from './PadUsers';

describe('Pad Avatar', () => {
  it('renders the users names', () => {
    const { getByText } = render(
      <PadUsers
        visible
        users={[
          {
            user: { name: 'John Doe', id: '1' },
            permission: PermissionType.ADMIN,
          },
          {
            user: { name: 'Doe John', id: '2' },
            permission: PermissionType.READ,
          },
        ]}
      />
    );

    expect(getByText(/john doe/i)).toBeVisible();
    expect(getByText(/doe john/i)).toBeVisible();
  });

  it('renders the users permissions', () => {
    const { getByText } = render(
      <PadUsers
        visible
        users={[
          {
            user: { name: 'John Doe', id: '1' },
            permission: PermissionType.ADMIN,
          },
          {
            user: { name: 'Doe John', id: '2' },
            permission: PermissionType.READ,
          },
        ]}
      />
    );

    expect(getByText(/admin/i)).toBeVisible();
    expect(getByText(/read/i)).toBeVisible();
  });
});
