import { render } from '@testing-library/react';
import { runCode } from '@decipad/language';

import { DateResult } from './DateResult';

it('renders full date', async () => {
  const { getByText } = render(
    <DateResult {...await runCode('date(2021-01-01)')} />
  );

  expect(getByText('Jan 1st 2021')).toBeVisible();
});

it('renders year date', async () => {
  const { getByText } = render(<DateResult {...await runCode('date(2021)')} />);

  expect(getByText('2021')).toBeVisible();
});

it('renders month date', async () => {
  const { getByText } = render(
    <DateResult {...await runCode('date(2021-01)')} />
  );

  expect(getByText('Jan 2021')).toBeVisible();
});

it('renders time', async () => {
  const { getByText } = render(
    <DateResult {...await runCode('date(2021-01-01 00:00)')} />
  );

  expect(getByText('Jan 1st 2021 24:00')).toBeVisible();
});
