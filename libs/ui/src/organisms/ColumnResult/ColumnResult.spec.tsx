import { FC } from 'react';
import { screen, render } from '@testing-library/react';
import { runCode } from '@decipad/language';

import { ColumnResult } from '..';
import {
  ResultsContextProvider,
  ResultsContextValue,
} from '../../lib/Contexts';
import { findParentWithStyle } from '@decipad/dom-test-utils';

function getAllClosestByRole(container: Element, role: string) {
  return screen.getAllByRole(
    (content, element) =>
      content === role &&
      element?.parentElement?.closest(container.tagName) === container
  );
}

function withResultContextWrapper(value: Partial<ResultsContextValue>): FC {
  return ({ children }) => {
    const { cursor = null, blockResults = {}, indexLabels = new Map() } = value;
    return (
      <ResultsContextProvider value={{ cursor, blockResults, indexLabels }}>
        {children}
      </ResultsContextProvider>
    );
  };
}

it('renders a single column table', async () => {
  const { getAllByRole } = render(
    <ColumnResult {...await runCode('[1, 2, 3]')} />
  );

  const rows = getAllByRole('row');
  const cells = getAllByRole('cell');

  expect(rows).toHaveLength(3);
  expect(cells).toHaveLength(3);
  cells.forEach((cell) => expect(cell).toBeVisible());
});

it('renders padding on cells contents', async () => {
  const { getByText } = render(
    <ColumnResult {...await runCode('[1, 2, 3]')} />
  );

  ['1', '2', '3']
    .map((text) => getByText(text))
    .map((cell) => findParentWithStyle(cell, 'padding'))
    .forEach((styles) => expect(styles?.padding).not.toBeNull());
});

describe('dimensions', () => {
  const code = `
      table = {
        H1 = ["A", "B", "C"]
        H2 = [1, 2, 3]
      }
      list = [1, 2, 3]
      list + table.H2
    `;
  const indexLabels = new Map([['table', ['A', 'B', 'C']]]);

  it('renders a bidimensional column', async () => {
    const { container } = render(<ColumnResult {...await runCode(code)} />, {
      wrapper: withResultContextWrapper({ indexLabels }),
    });

    const dimensions = getAllClosestByRole(
      container.firstElementChild!,
      'table'
    );

    expect(dimensions).toHaveLength(3);
  });

  it('renders labels', async () => {
    const { container } = render(<ColumnResult {...await runCode(code)} />, {
      wrapper: withResultContextWrapper({ indexLabels }),
    });

    const cells = getAllClosestByRole(container.firstElementChild!, 'cell');

    expect(cells).toHaveLength(3);

    cells
      .map((cell) => getAllClosestByRole(cell, 'cell'))
      .forEach((dimensionCells) => {
        expect(dimensionCells[0].textContent).toBe('A');
        expect(dimensionCells[2].textContent).toBe('B');
        expect(dimensionCells[4].textContent).toBe('C');
      });
  });

  it('renders left padding on cells of an unlabelled dimension containing another dimension', async () => {
    const { container } = render(<ColumnResult {...await runCode(code)} />, {
      wrapper: withResultContextWrapper({ indexLabels }),
    });

    const dimensions = getAllClosestByRole(
      container.firstElementChild!,
      'table'
    );

    dimensions
      .map((cell) => ({
        paddingLeft: findParentWithStyle(cell, 'paddingLeft')?.paddingLeft,
        padding: findParentWithStyle(cell, 'padding')?.padding,
      }))
      .forEach((styles) => {
        expect(styles?.paddingLeft).not.toBeUndefined();
        expect(styles?.paddingLeft).not.toBe('0px');
        expect(styles?.padding).toBeUndefined();
      });
  });

  it('renders no padding on cells of a labelled dimension containing another dimension', async () => {
    const newCode = `
      table = {
        H1 = ["A", "B", "C"]
        H2 = [1, 2, 3]
      }
      list = [1, 2, 3]
      table.H2 + list
    `;
    const { container } = render(<ColumnResult {...await runCode(newCode)} />, {
      wrapper: withResultContextWrapper({ indexLabels }),
    });

    const dimensions = getAllClosestByRole(
      container.firstElementChild!,
      'table'
    );

    dimensions
      .map((cell) => ({
        paddingLeft: findParentWithStyle(cell, 'paddingLeft')?.paddingLeft,
        padding: findParentWithStyle(cell, 'padding')?.padding,
      }))
      .forEach((styles) => {
        expect(styles?.paddingLeft).toBeUndefined();
        expect(styles?.padding).toBeUndefined();
      });
  });
});
