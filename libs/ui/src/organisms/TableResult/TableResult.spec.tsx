import { findParentWithStyle } from '@decipad/dom-test-utils';
import {
  getAllByRole as getAllDescendantsByRole,
  render,
} from '@testing-library/react';
import { runCode } from '../../test-utils';

import { TableResult } from '..';

const code = 'my_table = { H1 = [1, 2], H2 = ["A", "B"]}';
it('renders a table', async () => {
  const { getAllByRole } = render(<TableResult {...await runCode(code)} />);

  const headers = getAllByRole('columnheader');
  const cells = getAllByRole('cell');
  expect(headers).toHaveLength(2);
  expect(cells).toHaveLength(4);
  [...headers, ...cells].forEach((element) => expect(element).toBeVisible());
});

it('render side padding on cells with non-tabular content', async () => {
  const { getByText } = render(<TableResult {...await runCode(code)} />);

  const cellPaddings = ['1', '2', 'A', 'B']
    .map((text) => getByText(text))
    .map((cell) => findParentWithStyle(cell, 'paddingLeft')!.paddingLeft);

  expect(cellPaddings).toEqual(Array(4).fill(expect.stringMatching(/.+/)));
});

describe('dimensions', () => {
  const dimensionalCode = `
    table1 = {
      col11 = ["A", "B", "C"]
      col12 = ["D", "E", "F"]
    }
    table2 = {
      col21 = table1
      col22 = table1
    }
  `;

  it('renders tables inside tables', async () => {
    const { container } = render(
      <TableResult {...await runCode(dimensionalCode)} />
    );

    const dimensions = getAllDescendantsByRole(
      container.querySelector('table')!,
      'table'
    );

    expect(dimensions).toHaveLength(2);
  });

  it('renders left padding on first column cells containing another dimension', async () => {
    const { container } = render(
      <TableResult {...await runCode(dimensionalCode)} />
    );

    const dimensions = getAllDescendantsByRole(
      container.querySelector('table')!,
      'table'
    );

    expect(
      dimensions
        .map((cell) => findParentWithStyle(cell, 'paddingLeft')?.paddingLeft)
        .filter(Boolean)
    ).toEqual([expect.stringMatching(/.+/)]);
  });

  it('renders no padding on other cells containing another dimension', async () => {
    const { container } = render(
      <TableResult {...await runCode(dimensionalCode)} />
    );

    const dimensions = getAllDescendantsByRole(
      container.querySelector('table')!,
      'table'
    );

    expect(
      dimensions.map((cell) => findParentWithStyle(cell, 'padding')?.padding)
    ).toEqual([undefined, undefined]);
  });
});
