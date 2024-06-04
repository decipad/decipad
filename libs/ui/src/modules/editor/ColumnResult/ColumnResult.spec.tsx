import { FC } from 'react';
import { render, act } from '@testing-library/react';
import { findParentWithStyle } from '@decipad/dom-test-utils';
import { TestResultsProvider } from '@decipad/react-contexts';
import type { NotebookResults } from '@decipad/remote-computer';

import { runCode } from '../../../test-utils';
import { ColumnResult } from './ColumnResult';
import { timeout } from '@decipad/utils';

function withResultContextWrapper(
  value: Partial<NotebookResults>
): FC<React.PropsWithChildren<unknown>> {
  return ({ children }) => {
    return <TestResultsProvider {...value}>{children}</TestResultsProvider>;
  };
}

// eslint-disable-next-line jest/no-disabled-tests
it('renders a single column table', async () => {
  const result = await runCode('[1, 2, 3]', {
    doNotMaterialiseResults: true,
    blockId: 'block-id',
  });
  const allResults: NotebookResults = {
    blockResults: {
      'block-id': {
        type: 'computer-result',
        id: 'block-id',
        result,
        epoch: 1n,
      },
    },
    indexLabels: new Map(),
  };
  const { getAllByRole } = render(
    <ColumnResult
      element={{
        id: 'block-id',
      }}
      {...(result as any)}
    />,
    {
      wrapper: withResultContextWrapper(allResults),
    }
  );

  // time to stream columns
  await act(() => timeout(1000));

  const rows = getAllByRole('row');
  const cells = getAllByRole('cell');

  expect(rows).toHaveLength(4);
  expect(cells).toHaveLength(6);
  cells.forEach((cell) => expect(cell).toBeVisible());
});

// eslint-disable-next-line jest/no-disabled-tests
it('renders padding on cells contents', async () => {
  const result = await runCode('[1, 2, 3]', {
    doNotMaterialiseResults: true,
    blockId: 'block-id',
  });
  const allResults: NotebookResults = {
    blockResults: {
      'block-id': {
        type: 'computer-result',
        id: 'block-id',
        result,
        epoch: 1n,
      },
    },
    indexLabels: new Map(),
  };
  const { getByText } = render(
    <ColumnResult
      {...((await runCode('[10, 20, 30]')) as any)}
      element={{ id: 'block-id' }}
    />,
    {
      wrapper: withResultContextWrapper(allResults),
    }
  );

  // time to stream columns
  await act(() => timeout(1000));

  const cellPaddings = ['10', '20', '30']
    .map((text) => getByText(text))
    .map((cell) => findParentWithStyle(cell, 'paddingLeft')!.paddingLeft);
  expect(cellPaddings).toEqual([
    expect.stringMatching(/.+/),
    expect.stringMatching(/.+/),
    expect.stringMatching(/.+/),
  ]);
});

describe('dimensions', () => {
  const code = `
    table = {
      H1 = ["A", "B", "C"]
      H2 = [10, 20, 30]
    }
    list = [1, 2, 3]
    list + table.H2
  `;
  const indexLabels = new Map([['table', ['A', 'B', 'C']]]);

  // eslint-disable-next-line jest/no-disabled-tests
  it('renders a bidimensional column', async () => {
    const result = await runCode(code, { doNotMaterialiseResults: true });
    const allResults: NotebookResults = {
      blockResults: {
        'block-id': {
          type: 'computer-result',
          id: 'block-id',
          result,
          epoch: 1n,
        },
      },
      indexLabels,
    };
    const { container } = render(
      <ColumnResult
        {...((await result) as any)}
        element={{ id: 'block-id' }}
      />,
      {
        wrapper: withResultContextWrapper(allResults),
      }
    );

    // time to stream columns
    await act(() => timeout(1000));

    const rows = [...container.querySelectorAll('tbody > tr')];

    expect(rows).toHaveLength(9);

    const cells = rows.map((row) => {
      const roww = [...row.querySelectorAll('td, th')].map((cell) =>
        cell.getAttribute('rowspan') ? `${cell.textContent}` : cell.textContent
      );

      return (roww.length === 3 ? roww : ['-', ...roww]).map((r) =>
        r?.padStart(3)
      );
    });

    // Every 3 rows there's a label from `list`
    // Every row there's a label from `table`
    expect(cells.join('\n')).toMatchInlineSnapshot(`
      "  1,  A, 11
        -,  B, 21
        -,  C, 31
        2,  A, 12
        -,  B, 22
        -,  C, 32
        3,  A, 13
        -,  B, 23
        -,  C, 33"
    `);
  });
});
