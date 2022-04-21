import { render } from '@testing-library/react';
import { findParentWithStyle } from '@decipad/dom-test-utils';
import { InlineVariable } from './InlineVariable';

it('renders the children as code', () => {
  const { getByText } = render(
    <InlineVariable hideVariable={false}>Profits</InlineVariable>
  );
  expect(
    findParentWithStyle(getByText('Profits'), 'fontFamily')!.fontFamily
  ).toContain('monospace');
});
