import { render } from '@testing-library/react';
import { PadTopbarTooltip } from './PadTopbarTooltip';

describe('PadTopbar Tooltip', () => {
  it('shows the user name', () => {
    const { getByText } = render(
      <PadTopbarTooltip name="John Doe" permission="Admin" visible>
        <div>tooltip</div>
      </PadTopbarTooltip>
    );

    expect(getByText(/john doe/i)).toBeVisible();
  });

  it('shows the user permission', () => {
    const { getByText } = render(
      <PadTopbarTooltip name="John Doe" permission="Admin" visible>
        <div>tooltip</div>
      </PadTopbarTooltip>
    );

    expect(getByText(/admin/i)).toBeVisible();
  });
});
