import { render } from '@testing-library/react';
import { All } from './All';

it('renders a bold icon', () => {
  const { getByTitle } = render(<All />);
  expect(getByTitle(/all/i)).toBeInTheDocument();
});
