import { mockConsoleWarn } from '@decipad/testutils';
import { render } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { PlotResult } from './PlotResult';

const props: ComponentProps<typeof PlotResult> = {
  repeatedColumns: [],
  data: {
    table: [
      { aa: 'label 1', bb: 2 },
      { aa: 'label 2', bb: 20 },
      { aa: 'label 3', bb: 26 },
      { aa: 'label 4', bb: 17 },
    ],
  },
};

it('renders a plot', async () => {
  const { findByRole } = render(<PlotResult {...props} />);
  expect(await findByRole('graphics-document')).toBeVisible();
});

describe('given invalid input', () => {
  mockConsoleWarn();
});
