import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { InlineCodeError } from './InlineCodeError';

it('renders error icon', () => {
  const { getByTitle } = render(<InlineCodeError message="" url="" />);
<<<<<<< HEAD
  expect(getByTitle('Info')).toBeInTheDocument();
=======
  expect(getByTitle(/info/i)).toBeInTheDocument();
>>>>>>> origin
});

it('renders message when hovering the icon', async () => {
  const { findByText, getByTitle, queryByText } = render(
    <InlineCodeError message="Message" url="" />
  );

  expect(await queryByText('Message')).toBeNull();

<<<<<<< HEAD
  userEvent.hover(getByTitle('Info'));
=======
  userEvent.hover(getByTitle(/info/i));
>>>>>>> origin

  expect(await findByText('Message')).toBeInTheDocument();
});

it('renders documentation url when hovering the icon', async () => {
  const { findByText, getByTitle, queryByText } = render(
    <InlineCodeError message="" url="http://decipad.com" />
  );

<<<<<<< HEAD
  expect(await queryByText(/docs/)).toBeNull();

  userEvent.hover(getByTitle('Info'));

  expect(await findByText(/docs/)).toBeInTheDocument();
  expect(await findByText(/docs/)).toHaveAttribute(
=======
  expect(await queryByText(/doc/i)).toBeNull();

  userEvent.hover(getByTitle(/info/i));

  expect(await findByText(/doc/i)).toBeInTheDocument();
  expect(await findByText(/doc/i)).toHaveAttribute(
>>>>>>> origin
    'href',
    'http://decipad.com'
  );
});
