import { render } from '@testing-library/react';
import { Brand } from './Brand';

it('renders a brand icon', () => {
  const { getByTitle } = render(<Brand />);
  expect(getByTitle(/deci brand/i)).toBeInTheDocument();
});
