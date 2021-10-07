import { AccountAvatarMenu } from '@decipad/ui';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';

const props: ComponentProps<typeof AccountAvatarMenu> = {
  name: 'John Doe',
  email: 'john.doe@example.com',
  onLogout: () => null,
};

describe('AccountAvatarMenu', () => {
  it('opens and closes the menu on click', () => {
    const { getByLabelText, getByText, queryByText } = render(
      <AccountAvatarMenu {...props} />
    );
    expect(queryByText(/log.*out/i)).not.toBeInTheDocument();

    userEvent.click(getByLabelText(/avatar/i));
    expect(getByText(/log.*out/i, { selector: 'nav li button' })).toBeVisible();

    userEvent.click(getByLabelText(/avatar/i));
    expect(queryByText(/log.*out/i)).not.toBeInTheDocument();
  });
});
