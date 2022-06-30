import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { ErrorPage } from './ErrorPage';

const props: ComponentProps<typeof ErrorPage> = { Heading: 'h1' };

it('changes the back link if the user is authenticated', () => {
  const { rerender } = render(<ErrorPage {...props} authenticated={false} />);
  const unauthenticatedBackLink = screen.getByRole('link').getAttribute('href');

  rerender(<ErrorPage {...props} authenticated />);
  const authenticatedBackLink = screen.getByRole('link').getAttribute('href');

  expect(authenticatedBackLink).not.toEqual(unauthenticatedBackLink);
});

it('shows default text for an unknown error', () => {
  render(<ErrorPage {...props} wellKnown={undefined} />);
  expect(screen.getAllByText(/.+/).map(({ textContent }) => textContent))
    .toMatchInlineSnapshot(`
    Array [
      "Sorry, we did something wrong",
      "Decipad isn't accessible right now. We're probably fixing this right now",
      "Back to our website",
    ]
  `);
});

it('shows explanatory text for a 404 error', () => {
  render(<ErrorPage {...props} wellKnown="404" />);
  expect(screen.getAllByText(/.+/).map(({ textContent }) => textContent))
    .toMatchInlineSnapshot(`
    Array [
      "Something went wrong",
      "The link you tried may be broken, or the page may have been removed",
      "The geeks call this a 404 error",
      "Back to our website",
    ]
  `);
});

it('shows explanatory text for a 500 error', () => {
  render(<ErrorPage {...props} wellKnown="500" />);
  expect(screen.getAllByText(/.+/).map(({ textContent }) => textContent))
    .toMatchInlineSnapshot(`
    Array [
      "Sorry, we did something wrong",
      "Decipad isn't accessible right now. We're probably fixing this right now",
      "The geeks call this a 500 error",
      "Back to our website",
    ]
  `);
});
