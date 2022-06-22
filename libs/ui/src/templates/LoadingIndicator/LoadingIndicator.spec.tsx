import { render, screen } from '@testing-library/react';
import { LoadingIndicator } from './LoadingIndicator';

it('renders a loading indicator', () => {
  render(<LoadingIndicator />);
  expect(screen.getByTitle(/loading/i)).toBeInTheDocument();
});
