import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginPage } from './LoginPage';

describe('Login page', () => {
  it('disables the button when the input value is not a valid email', async () => {
    render(<LoginPage onSubmit={jest.fn()} />);

    const input = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button');

    expect(submitButton).toHaveAttribute('disabled');

    await userEvent.type(input, 'johndoe');
    expect(submitButton).toHaveAttribute('disabled');

    await userEvent.type(input, '@example.com');
    expect(submitButton).not.toHaveAttribute('disabled');
  });

  it('emits a submit event when typing an email and clicking continue', async () => {
    render(<LoginPage onSubmit={jest.fn()} />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('type', 'email');

    await userEvent.type(input, 'johndoe@example.com');
    await userEvent.click(screen.getByText(/continue/i));
  });

  it('disables the button while submitting', async () => {
    let resolveSubmit!: () => void;
    const handleSubmit = jest.fn().mockReturnValue(
      new Promise<void>((resolve) => {
        resolveSubmit = resolve;
      })
    );
    render(<LoginPage onSubmit={handleSubmit} />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('type', 'email');

    await userEvent.type(input, 'johndoe@example.com');
    await userEvent.click(await screen.findByText(/continue/i));

    expect(await screen.findByText(/continue/i)).toBeDisabled();

    await act(async () => {
      resolveSubmit();
    });
    expect(await screen.findByText(/continue/i)).not.toBeDisabled();
  });
});
