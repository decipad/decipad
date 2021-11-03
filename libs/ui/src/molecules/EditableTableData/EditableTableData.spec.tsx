import { ComponentProps } from 'react';
import { render, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { EditableTableData } from './EditableTableData';
import { noop } from '../../utils';

const props: ComponentProps<typeof EditableTableData> = {
  onChange: noop,
  rowNumber: 1,
  validate: () => true,
  value: 'Table Data',
};

it('renders the text', () => {
  const { getByRole } = render(
    <table>
      <tbody>
        <tr>
          <EditableTableData {...props} />
        </tr>
      </tbody>
    </table>
  );

  expect(getByRole('textbox')).toBeVisible();
  expect((getByRole('textbox') as HTMLInputElement).value).toBe('Table Data');
});

describe('onChange prop', () => {
  it('gets called when new text is submitted', () => {
    const onChange = jest.fn();
    const { getByRole } = render(
      <table>
        <tbody>
          <tr>
            <EditableTableData {...props} onChange={onChange} />
          </tr>
        </tbody>
      </table>
    );

    userEvent.type(getByRole('textbox'), ' Edited');
    fireEvent.keyDown(getByRole('textbox'), { key: 'Enter' });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('Table Data Edited');
  });
});
