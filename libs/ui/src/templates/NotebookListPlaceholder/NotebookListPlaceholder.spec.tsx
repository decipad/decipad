import { render, screen } from '@testing-library/react';
import { NotebookListPlaceholder } from './NotebookListPlaceholder';

it('renders a loading placeholder', () => {
  render(<NotebookListPlaceholder />);
  expect(screen.getByLabelText(/notebook.+loading/i)).toBeVisible();
});
