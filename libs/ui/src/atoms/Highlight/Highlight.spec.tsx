import { render } from '@testing-library/react';
import { findParentWithStyle } from '@decipad/dom-test-utils';
import { Highlight } from './Highlight';

it('renders the children as highlight', () => {
  const { getByText } = render(<Highlight>text</Highlight>);
  expect(
    findParentWithStyle(getByText('text'), 'backgroundColor')!.backgroundColor
  ).toHaveValue();
});
