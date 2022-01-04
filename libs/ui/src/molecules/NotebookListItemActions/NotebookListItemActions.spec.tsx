import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotebookListItemActions } from './NotebookListItemActions';

it('renders a list of 4 actions', () => {
  const { getAllByRole } = render(
    <NotebookListItemActions href="" exportFileName="" exportHref="" />
  );
  expect(getAllByRole('listitem')).toHaveLength(4);
});

it('links to the notebook', () => {
  const { getByText } = render(
    <NotebookListItemActions
      href="/notebook"
      exportFileName=""
      exportHref="/exporthref"
    />
  );
  expect(getByText(/open/i)).toHaveAttribute('href', '/notebook');
  expect(getByText(/export/i)).toHaveAttribute('href', '/exporthref');
});

it('can duplicate an notebook', () => {
  const handleDuplicate = jest.fn();
  const { getByText } = render(
    <NotebookListItemActions
      href=""
      onDuplicate={handleDuplicate}
      exportFileName=""
      exportHref=""
    />
  );

  userEvent.click(getByText(/dup/i));
  expect(handleDuplicate).toHaveBeenCalled();
});

it('can delete an notebook', () => {
  const handleDelete = jest.fn();
  const { getByText } = render(
    <NotebookListItemActions
      href=""
      onDelete={handleDelete}
      exportFileName=""
      exportHref=""
    />
  );

  userEvent.click(getByText(/del|rem/i, { selector: 'button' }));
  expect(handleDelete).toHaveBeenCalled();
});
