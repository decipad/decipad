import { render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { NotebookListItem } from './NotebookListItem';

const props: ComponentProps<typeof NotebookListItem> = {
  id: 'my-notebook',
  name: 'My Notebook',
  exportFileName: '',
  exportHref: '',
  icon: 'Rocket',
  iconColor: 'Catskill',
};

it('links to the notebook with its name', () => {
  render(<NotebookListItem {...props} name="My Notebook" id="my-notebook" />);
  expect(screen.getByText('My Notebook').closest('a')).toHaveAttribute(
    'href',
    expect.stringContaining('my-notebook')
  );
});

it('renders a placeholder for an empty name', () => {
  render(<NotebookListItem {...props} name="" />);
  expect(screen.getByText(/my note(book|pad)/i)).toBeVisible();
});

it('renders the default icon', () => {
  render(<NotebookListItem {...props} />);
  expect(screen.getByTitle(/rocket/i)).toBeInTheDocument();
});
