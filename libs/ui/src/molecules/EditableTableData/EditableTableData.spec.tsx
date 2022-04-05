import { render } from '@testing-library/react';
import { EditableTableData } from './EditableTableData';

it('renders the text', () => {
  const { getByText } = render(
    <table>
      <tbody>
        <tr>
          <EditableTableData>Td Element</EditableTableData>
        </tr>
      </tbody>
    </table>
  );

  expect(getByText('Td Element')).toBeVisible();
});
