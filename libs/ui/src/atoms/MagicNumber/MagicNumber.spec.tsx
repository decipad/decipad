import { findParentWithStyle } from '@decipad/dom-test-utils';
import { render } from '@testing-library/react';
import { MagicNumber } from './MagicNumber';

it('renders the children as code', () => {
  const { getByText } = render(<MagicNumber></MagicNumber>);
  expect(
    findParentWithStyle(getByText('Profits'), 'fontFamily')!.fontFamily
  ).toContain('monospace');
});
