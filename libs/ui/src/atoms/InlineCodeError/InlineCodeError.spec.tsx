import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { InlineCodeError } from './InlineCodeError';

it('renders error icon', () => {
  const { getByTitle } = render(<InlineCodeError message="" url="" />);
  expect(getByTitle('Info')).toBeInTheDocument();
});

it('renders message when hovering the icon', async () => {
  const { findByText, getByTitle, queryByText } = render(
    <InlineCodeError message="Message" url="" />
  );

  expect(await queryByText('Message')).toBeNull();

  userEvent.hover(getByTitle('Info'));

  expect(await findByText('Message')).toBeInTheDocument();
});

it('renders documentation url when hovering the icon', async () => {
  const { findByText, getByTitle, queryByText } = render(
    <InlineCodeError message="" url="http://decipad.com" />
  );

  expect(await queryByText(/docs/)).toBeNull();

  userEvent.hover(getByTitle('Info'));

  expect(await findByText(/docs/)).toBeInTheDocument();
  expect(await findByText(/docs/)).toHaveAttribute(
    'href',
    'http://decipad.com'
  );
});
