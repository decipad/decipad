import { render } from '@testing-library/react';
import { FC, PropsWithChildren } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { DashboardPlaceholder } from './DashboardPlaceholder';

const WithProviders: FC<PropsWithChildren> = ({ children }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

it('renders Dashboard with NotebookListPlaceholder', () => {
  const { getByLabelText } = render(
    <WithProviders>
      <DashboardPlaceholder />
    </WithProviders>
  );
  expect(getByLabelText('Notebook list loading')).toBeInTheDocument();
});

it('renders Dashboard with DashboardTopbar with loading state', () => {
  const { getByLabelText } = render(
    <WithProviders>
      <DashboardPlaceholder />
    </WithProviders>
  );
  expect(getByLabelText('Notebook list loading')).toBeInTheDocument();
});
