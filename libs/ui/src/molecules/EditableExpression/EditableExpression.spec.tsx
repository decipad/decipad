import { render } from '@testing-library/react';

import { EditableExpression } from './EditableExpression';

it('renders children', () => {
  const { getByText } = render(
    <EditableExpression focused content="">
      children
    </EditableExpression>
  );
  expect(getByText('children')).toBeVisible();
});
