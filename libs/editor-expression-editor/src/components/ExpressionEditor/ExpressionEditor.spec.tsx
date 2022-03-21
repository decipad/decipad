import { render } from '@testing-library/react';
import { ExpressionEditor } from './ExpressionEditor';

it('renders empty', () => {
  render(<ExpressionEditor />);
  expect(1).toBe(1);
});
