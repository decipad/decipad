import { render, screen } from '@testing-library/react';
import { CodeLine } from '../CodeLine/CodeLine';
import { FormulasDrawer } from './FormulasDrawer';

it('renders children', async () => {
  render(
    <FormulasDrawer>
      <CodeLine variant="table">42 + 1337</CodeLine>
    </FormulasDrawer>
  );

  expect(screen.getByText('42 + 1337')).toBeVisible();
});
