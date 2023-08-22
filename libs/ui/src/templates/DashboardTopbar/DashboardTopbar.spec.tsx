import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps, FC, PropsWithChildren } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { DashboardTopbar } from './DashboardTopbar';

const props: ComponentProps<typeof DashboardTopbar> = {};

const WithProviders: FC<PropsWithChildren> = ({ children }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

it('renders a button to create a new notebook', async () => {
  const handleCreateNotebook = jest.fn();
  const { getByText } = render(
    <WithProviders>
      <DashboardTopbar {...props} onCreateNotebook={handleCreateNotebook} />
    </WithProviders>
  );

  await userEvent.click(getByText(/new.+notebook/i));
  expect(handleCreateNotebook).toHaveBeenCalled();
});
