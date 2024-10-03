import { it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Trend } from '..';

it('renders children', () => {
  const { getByText } = render(<Trend>children</Trend>);
  expect(getByText('children')).toBeVisible();
});
