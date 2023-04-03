import { render, screen } from '@testing-library/react';
import { MouseSparkle } from './MouseSparkle';

it('renders a table icon for slash commands', () => {
  render(<MouseSparkle />);
  expect(screen.getByTitle(/mouse/i)).toBeInTheDocument();
});
