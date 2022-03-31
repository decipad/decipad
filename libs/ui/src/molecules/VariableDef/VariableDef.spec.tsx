import { render } from '@testing-library/react';

import { VariableDef } from './VariableDef';

it('renders children', () => {
  const { getByText } = render(<VariableDef focused>children</VariableDef>);
  expect(getByText('children')).toBeVisible();
});

it('renders placeholder when empty and focused', () => {
  const { getByText } = render(
    <VariableDef focused empty>
      children
    </VariableDef>
  );
  expect(getByText('children')).toHaveAttribute('aria-placeholder', '1 km');
});
