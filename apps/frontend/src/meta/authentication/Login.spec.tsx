import { mockConsoleError } from '@decipad/testutils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn, SignInResponse } from 'next-auth/react';
import { Login } from './Login';

jest.mock('next-auth/react');
let resolveSignIn!: (resp: SignInResponse) => void;
let rejectSignIn!: (error: Error) => void;
beforeEach(() => {
  (signIn as jest.MockedFunction<typeof signIn>).mockReturnValue(
    new Promise<SignInResponse>((resolve, reject) => {
      resolveSignIn = resolve;
      rejectSignIn = reject;
    })
  );
});
afterEach(() =>
  resolveSignIn({ ok: true, error: undefined, status: 200, url: null })
);

it('disables the login button while the signin request is processed', async () => {
  render(<Login />);
  await userEvent.type(
    await screen.findByPlaceholderText(/e-?mail/i),
    'me@example.com'
  );

  await userEvent.click(await screen.findByText(/continue/i));
  expect(await screen.findByText(/continue/i)).toBeDisabled();
});

it('shows a message when the signin request is processed', async () => {
  render(<Login />);
  await userEvent.type(
    await screen.findByPlaceholderText(/e-?mail/i),
    'me@example.com'
  );
  await userEvent.click(await screen.findByText(/continue/i));

  resolveSignIn({ ok: true, error: undefined, status: 200, url: null });
  expect(await screen.findByText(/confirmation.+link/i)).toBeVisible();
});

describe('if the signin request fails', () => {
  mockConsoleError();

  it('shows an error message if the signin request fails', async () => {
    render(<Login />);
    await userEvent.type(
      await screen.findByPlaceholderText(/e-?mail/i),
      'me@example.com'
    );
    await userEvent.click(await screen.findByText(/continue/i));

    rejectSignIn(new Error('oopsie'));
    expect(await screen.findByText(/sorry.+wrong/i)).toBeVisible();
  });
});
