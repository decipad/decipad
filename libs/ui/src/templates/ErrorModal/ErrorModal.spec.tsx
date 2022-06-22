import { render, screen } from '@testing-library/react';
import { ErrorModal } from './ErrorModal';

it('renders a dialog', () => {
  render(<ErrorModal Heading="h1" wellKnown="404" />);
  expect(screen.getByRole('dialog')).toBeVisible();
});

it('shows explanatory text for a 404', () => {
  render(<ErrorModal Heading="h1" wellKnown="404" />);
  expect(screen.getAllByText(/.+/).map(({ textContent }) => textContent))
    .toMatchInlineSnapshot(`
    Array [
      "Something went wrong",
      "The link you tried may be broken, or the page may have been removed.",
      "(The geeks call this a 404 error)",
      "Back to workspace",
    ]
  `);
});
