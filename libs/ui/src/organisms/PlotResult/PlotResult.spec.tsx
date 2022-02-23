import { render } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { PlotResult } from './PlotResult';

const plotResult: ComponentProps<typeof PlotResult> = {
  onError: (err: Error) => {
    throw err;
  },
  onNewView: () => {
    // eslint-disable-next-line no-console
    console.log('new view');
  },
  spec: {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    data: { name: 'table' },
    encoding: {
      x: { field: 'aa', type: 'nominal' },
      y: { field: 'bb', type: 'quantitative' },
      size: { field: 'bb', type: 'quantitative' },
      color: { field: 'aa', type: 'nominal' },
    },
    mark: { type: 'circle', tooltip: true },
  },
  data: {
    table: [
      { aa: 'label 1', bb: 2 },
      { aa: 'label 2', bb: 20 },
      { aa: 'label 3', bb: 26 },
      { aa: 'label 4', bb: 17 },
    ],
  },
};

// cannot test this component in this environment because Vega will not work on JSDOM

// eslint-disable-next-line jest/no-disabled-tests
it.skip('renders', async () => {
  const { findByRole } = render(<PlotResult {...plotResult} />);
  expect(await findByRole('Vega visualization')).toBeVisible();
});
