import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockConsoleError } from '@decipad/testutils';
import { signIn } from 'next-auth/client';
import { Login } from './Login';

jest.mock('next-auth/client');
let resolveSignIn!: () => void;
let rejectSignIn!: (error: Error) => void;
beforeEach(() => {
  (signIn as jest.MockedFunction<typeof signIn>).mockReturnValue(
    new Promise<void>((resolve, reject) => {
      resolveSignIn = resolve;
      rejectSignIn = reject;
    })
  );
});
afterEach(() => resolveSignIn());

it('disables the login button while the signin request is processed', async () => {
  const { findByText, findByPlaceholderText } = render(<Login />);
  await userEvent.type(
    await findByPlaceholderText(/e-?mail/i),
    'me@example.com'
  );

  await userEvent.click(await findByText(/continue/i));
  expect(await findByText(/continue/i)).toBeDisabled();
});

it('shows a message when the signin request is processed', async () => {
  const { findByText, findByPlaceholderText } = render(<Login />);
  await userEvent.type(
    await findByPlaceholderText(/e-?mail/i),
    'me@example.com'
  );
  await userEvent.click(await findByText(/continue/i));

  resolveSignIn();
  expect(await findByText(/confirmation.+link/i)).toBeVisible();
});

describe('if the signin request fails', () => {
  mockConsoleError();

  it('shows an error message if the signin request fails', async () => {
    const { findByText, findByPlaceholderText } = render(<Login />);
    await userEvent.type(
      await findByPlaceholderText(/e-?mail/i),
      'me@example.com'
    );
    await userEvent.click(await findByText(/continue/i));

    rejectSignIn(new Error('oopsie'));
    expect(await findByText(/sorry.+wrong/i)).toBeVisible();
  });
});
