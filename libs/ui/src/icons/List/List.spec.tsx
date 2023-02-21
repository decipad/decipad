import { render, screen } from '@testing-library/react';
import { List } from './List';

it('renders a bolt icon', () => {
  render(<List />);
  expect(screen.getByTitle(/List/i)).toBeInTheDocument();
});
