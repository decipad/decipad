import { render } from '@testing-library/react';
import domToPlaywright from 'dom-to-playwright';

import { TableData } from './TableData';

afterEach(async () => {
  await jestPlaywright.resetPage();
});

it('renders the row number on the first cell', async () => {
  const { getByText } = render(
    <table>
      <tbody>
        <tr>
          <TableData rowNumber={1}>Td Element</TableData>
          <TableData rowNumber={2}>Td Element2</TableData>
        </tr>
      </tbody>
    </table>
  );
  const { select } = await domToPlaywright(page, document);

  const tableDataElement = getByText('Td Element').closest('td')!;

  const { content } = await page.$eval(select(tableDataElement), (elem) =>
    getComputedStyle(elem, ':before')
  );

  expect(content).toBe('"1"');
});

it('does not render the row number on the second cell', async () => {
  const { getByText } = render(
    <table>
      <tbody>
        <tr>
          <TableData rowNumber={1}>Td Element</TableData>
          <TableData rowNumber={2}>Td Element2</TableData>
        </tr>
      </tbody>
    </table>
  );
  const { select } = await domToPlaywright(page, document);

  const tableDataElement = getByText('Td Element2').closest('td')!;

  const { content } = await page.$eval(select(tableDataElement), (elem) =>
    getComputedStyle(elem, ':before')
  );

  expect(content).toBe('none');
});
