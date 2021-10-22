import { render } from '@testing-library/react';
import { PadUsers } from './PadUsers';

describe('Pad Avatar', () => {
  it('renders the users names', () => {
    const { getByText } = render(
      <PadUsers
        visible
        users={[
          { name: 'John Doe', permission: 'Admin' },
          { name: 'Doe John', permission: 'Viewer' },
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
          { name: 'John Doe', permission: 'Admin' },
          { name: 'Doe John', permission: 'Viewer' },
        ]}
      />
    );

    expect(getByText(/admin/i)).toBeVisible();
    expect(getByText(/viewer/i)).toBeVisible();
  });
});
