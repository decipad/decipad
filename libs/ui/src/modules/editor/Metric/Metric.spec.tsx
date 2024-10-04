import { it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Metric } from '..';

it('renders children', () => {
  const { getByText } = render(<Metric>children</Metric>);
  expect(getByText('children')).toBeVisible();
});
