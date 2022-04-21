import { render, screen } from '@testing-library/react';
import { EditableTableData } from '..';
import { TableData } from '../../atoms';
import { TableRow } from './TableRow';

it('renders a table data', () => {
  const { getByText } = render(
    <table>
      <tbody>
        <TableRow>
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
        <TableRow>
          <EditableTableData value="Table Data" />
        </TableRow>
      </tbody>
    </table>
  );

  expect(getByRole('textbox')).toBeVisible();
});

it('renders the remove row button', () => {
  const { getByTitle } = render(
    <table>
      <tbody>
        <TableRow>
          <TableData>Table Data</TableData>
        </TableRow>
      </tbody>
    </table>
  );

  expect(getByTitle(/minus/i).closest('button')!).toBeVisible();
});

describe('rightGutter prop', () => {
  it('is rendered in the rightmost table cell', async () => {
    render(
      <table>
        <tbody>
          <TableRow rightGutter={<td>gutter</td>}>
            <TableData>Table Data</TableData>
          </TableRow>
        </tbody>
      </table>
    );

    const cells = screen.getAllByRole('cell');
    expect(cells).toHaveLength(2);

    const [, rightGutter] = cells;
    expect(rightGutter).toHaveTextContent('gutter');
  });
});
