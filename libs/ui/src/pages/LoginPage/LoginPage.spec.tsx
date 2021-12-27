import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginPage } from './LoginPage';

describe('Login page', () => {
  it('renders the email input', () => {
    const { getByRole } = render(<LoginPage formOnSubmit={jest.fn()} />);

    const input = getByRole('textbox');
    expect(input).toHaveAttribute('type', 'email');

    userEvent.type(input, 'johndoe@gmail.com');
    expect(input).toHaveDisplayValue('johndoe@gmail.com');
  });

  it('disables the button when the input value is not a valid email', () => {
    const { getByRole } = render(<LoginPage formOnSubmit={jest.fn()} />);

    const input = getByRole('textbox');
    const submitButton = getByRole('button');

    expect(submitButton).toHaveAttribute('disabled', '');

    userEvent.type(input, 'johndoe@gmail.com');
    expect(submitButton).not.toHaveAttribute('disabled', '');
  });
});
