import { Computer } from '@decipad/language';
import { render } from '@testing-library/react';
import { ExpressionEditor } from './ExpressionEditor';

const computer = () => new Computer();

it('renders expression', () => {
  render(<ExpressionEditor value="abc" computer={computer()} />);
  expect(1).toBe(1);
});
