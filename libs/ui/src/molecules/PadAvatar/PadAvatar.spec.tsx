import { render } from '@testing-library/react';
import { PadAvatar } from './PadAvatar';

describe('Pad Avatar', () => {
  it('renders the user name', () => {
    const { getByText } = render(
      <PadAvatar name="John Doe" permission="Admin" visible />
    );

    expect(getByText(/john doe/i)).toBeVisible();
  });

  it('renders the user permission', () => {
    const { getByText } = render(
      <PadAvatar name="John Doe" permission="Admin" visible />
    );

    expect(getByText(/admin/i)).toBeVisible();
  });
});
