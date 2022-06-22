import { render, screen } from '@testing-library/react';
import { VariableEditor } from '..';

it('renders children', async () => {
  render(<VariableEditor>children</VariableEditor>);
  expect(screen.getByText('children')).toBeVisible();
});
