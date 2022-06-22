import { render, screen } from '@testing-library/react';
import { runCode } from '../../test-utils';
import { RangeResult } from './RangeResult';

it('renders range', async () => {
  render(<RangeResult {...await runCode('range(1 through 10)')} />);

  expect(screen.getByText('1')).toBeVisible();
  expect(screen.getByText('10')).toBeVisible();
});

it('renders date range', async () => {
  render(
    <RangeResult {...await runCode('range(date(2021) through date(2031))')} />
  );

  expect(screen.getByText('2021')).toBeVisible();
  expect(screen.getByText('2031')).toBeVisible();
});
