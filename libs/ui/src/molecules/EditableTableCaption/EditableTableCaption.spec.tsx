import { render } from '@testing-library/react';

import { EditableTableCaption } from './EditableTableCaption';

it('renders the text', () => {
  const { getByRole } = render(
    <table>
      <EditableTableCaption>TableName</EditableTableCaption>
    </table>
  );

  expect(getByRole('textbox')).toBeVisible();
  expect(getByRole('textbox')).toHaveValue('TableName');
});
