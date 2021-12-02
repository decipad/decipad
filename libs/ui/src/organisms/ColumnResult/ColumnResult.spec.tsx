import { render } from '@testing-library/react';
import { runCode } from '@decipad/language';

import { ColumnResult } from './ColumnResult';

describe('variant prop', () => {
  it('renders a table by default', async () => {
    const { getAllByRole } = render(
      <ColumnResult {...await runCode('[1, 2, 3]')} />
    );

    const cells = getAllByRole('cell');
    expect(cells).toHaveLength(3);
    cells.forEach((cell) => expect(cell).toBeVisible());
  });

  it('renders the inline text', async () => {
    const { container } = render(
      <ColumnResult {...await runCode('[1, 2, 3]')} variant="inline" />
    );

    expect(container.textContent).toMatchInlineSnapshot(`"1, 2, 3"`);
  });
});
