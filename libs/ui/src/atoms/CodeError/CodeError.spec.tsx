import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CodeError } from './CodeError';

it('renders error icon', () => {
  render(<CodeError message="" url="" />);
  expect(screen.getByTitle(/Warning/i)).toBeInTheDocument();
});

it('renders message when hovering the icon', async () => {
  render(<CodeError message="Message" url="" />);

  expect(screen.queryByText('Message')).toBeNull();

  await userEvent.hover(screen.getByTitle(/Warning/i));

  act(() => {
    waitFor(async () =>
      expect(await screen.findByText('Message')).toBeInTheDocument()
    );
  });
});

it('renders documentation url when hovering the icon', async () => {
  render(<CodeError message="" url="http://decipad.com/" />);

  expect(screen.queryByText(/doc/i)).toBeNull();

  await userEvent.hover(screen.getByTitle(/Warning/i));

  act(() => {
    waitFor(() => expect(screen.findByText(/doc/i)).toBeInTheDocument());
    waitFor(() =>
      expect(screen.findByText(/doc/i)).toHaveAttribute(
        'href',
        'http://decipad.com/'
      )
    );
  });
});
