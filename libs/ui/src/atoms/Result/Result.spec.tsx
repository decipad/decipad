import { render } from '@testing-library/react';
import { Result } from './Result';

it('renders children', () => {
  const { getByText } = render(<Result>value</Result>);
  expect(getByText('value')).toBeVisible();
});
