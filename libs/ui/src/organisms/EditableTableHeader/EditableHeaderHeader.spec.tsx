import { ComponentProps } from 'react';
import { render, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EditableTableHeader } from './EditableTableHeader';
import { noop } from '../../utils';

const defaultProps: ComponentProps<typeof EditableTableHeader> = {
  onChange: noop,
  onChangeColumnType: noop,
  onRemoveColumn: noop,
  type: 'string',
  value: 'Table Data',
};

it('renders the value', () => {
  const { getByRole } = render(
    <table>
      <tbody>
        <tr>
          <EditableTableHeader {...defaultProps} />
        </tr>
      </tbody>
    </table>
  );

  expect(getByRole('textbox')).toBeVisible();
});

it('renders the updated value', () => {
  const { getByRole } = render(
    <table>
      <tbody>
        <tr>
          <EditableTableHeader {...defaultProps} />
        </tr>
      </tbody>
    </table>
  );

  expect((getByRole('textbox') as HTMLInputElement).value).toBe('Table Data');

  userEvent.type(getByRole('textbox'), ' Edited');
  fireEvent.keyDown(getByRole('textbox'), { key: 'Enter' });

  expect((getByRole('textbox') as HTMLInputElement).value).toBe(
    'Table Data Edited'
  );
});
