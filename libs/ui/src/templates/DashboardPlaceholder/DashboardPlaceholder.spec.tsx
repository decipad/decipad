import { render, screen } from '@testing-library/react';
import { DashboardPlaceholder } from './DashboardPlaceholder';

it('renders Dashboard with NotebookListPlaceholder', () => {
  render(<DashboardPlaceholder />);
  expect(screen.getByLabelText('Notebook list loading')).toBeInTheDocument();
});

it('renders Dashboard with DashboardTopbar with loading state', () => {
  render(<DashboardPlaceholder />);
  expect(screen.getByLabelText('Notebooks loading')).toBeInTheDocument();
});
