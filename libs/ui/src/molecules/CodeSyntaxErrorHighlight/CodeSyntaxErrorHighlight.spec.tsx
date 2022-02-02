import { ComponentProps } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { CodeSyntaxErrorHighlight } from './CodeSyntaxErrorHighlight';

it('renders children', () => {
  const { getByText } = render(
    <CodeSyntaxErrorHighlight>text</CodeSyntaxErrorHighlight>
  );
  expect(getByText('text')).toBeVisible();
});

it.each<[ComponentProps<typeof CodeSyntaxErrorHighlight>['kind'], string]>([
  ['mismatched-brackets', 'does not match'],
  ['never-closed', 'closing bracket'],
  ['never-opened', 'opening bracket'],
])(
  'renders a message for a %s error when hovering the text',
  async (kind, message) => {
    const messageRegex = new RegExp(message, 'i');
    const { findByText, getByText, queryByText } = render(
      <CodeSyntaxErrorHighlight kind={kind}>text</CodeSyntaxErrorHighlight>
    );

    expect(await queryByText(messageRegex)).toBeNull();

    userEvent.hover(getByText('text'));

    expect(await findByText(messageRegex)).toBeInTheDocument();
  }
);

it('renders a message for a other syntax errors when hovering the text', async () => {
  const { findByText, getByText, queryByText } = render(
    <CodeSyntaxErrorHighlight>text</CodeSyntaxErrorHighlight>
  );

  expect(await queryByText(/invalid/i)).toBeNull();

  userEvent.hover(getByText('text'));

  expect(await findByText(/invalid/i)).toBeInTheDocument();
});
