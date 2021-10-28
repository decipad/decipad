import { render } from '@testing-library/react';
import { CaretRight } from './CaretRight';

it('renders a create icon', () => {
  const { getByTitle } = render(<CaretRight />);
  expect(getByTitle(/caret right/i)).toBeInTheDocument();
});
