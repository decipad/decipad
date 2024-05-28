import { render, screen } from '@testing-library/react';
import { PlotParams } from './PlotParams';
import { plotParams } from './test-helpers';

it('renders a the plot params', () => {
  render(<PlotParams {...plotParams} />);
  expect(screen.getAllByText(/Settings/i)).toHaveLength(1);
});
