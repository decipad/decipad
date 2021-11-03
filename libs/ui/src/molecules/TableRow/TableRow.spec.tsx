import { render } from '@testing-library/react';
import { EditableTableData } from '..';
import { TableData } from '../../atoms';
import { TableRow } from './TableRow';
import { noop } from '../../utils';

it('renders a table data', () => {
  const { getByText } = render(
    <table>
      <tbody>
        <TableRow rowNumber={1}>
          <TableData>Table Data</TableData>
        </TableRow>
      </tbody>
    </table>
  );

  expect(getByText('Table Data')).toBeVisible();
});

it('renders an editable table data', () => {
  const { getByRole } = render(
    <table>
      <tbody>
        <TableRow rowNumber={1}>
          <EditableTableData
            onChange={noop}
            validate={() => true}
            value="Table Data"
          />
        </TableRow>
      </tbody>
    </table>
  );

  expect(getByRole('textbox')).toBeVisible();
});
