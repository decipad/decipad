import { render } from '@testing-library/react';
import { Type } from '@decipad/language';

import { InlineColumnResult } from './InlineColumnResult';

it('renders value', () => {
  const { getByText } = render(
    <InlineColumnResult
      value={[10, 20, 30]}
      type={{ columnSize: 3, cellType: { type: 'number' } } as Type}
    />
  );

  expect(getByText('10, 20, 30')).toBeVisible();
});
