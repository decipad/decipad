import { render } from '@testing-library/react';
import { CaretDown } from './CaretDown';

it('renders a create icon', () => {
  const { getByTitle } = render(<CaretDown />);
  expect(getByTitle(/caret down/i)).toBeInTheDocument();
});
