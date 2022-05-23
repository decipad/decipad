import { render } from '@testing-library/react';
import { FormulasDrawer } from './FormulasDrawer';

it('renders children', async () => {
  const { getByText } = render(
    <FormulasDrawer>
      <span>Code</span>
    </FormulasDrawer>
  );

  expect(getByText('Code')).toBeVisible();
});
