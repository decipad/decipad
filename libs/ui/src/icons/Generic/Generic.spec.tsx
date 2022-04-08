import { render } from '@testing-library/react';
import { Generic } from './Generic';

it('renders a code icon', () => {
  const { getByTitle } = render(<Generic />);
  expect(getByTitle(/generic/i)).toBeInTheDocument();
});
