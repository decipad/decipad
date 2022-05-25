import { F } from '@decipad/fraction';
import { prettyDOM, render, screen } from '@testing-library/react';
import { FC } from 'react';
import { PowerTableDataLayout as TPowerTableDataLayout } from '../../types';
import { HeaderProps, PowerTableDataLayout, SmartProps } from '.';

const Header: FC<HeaderProps> = (props) => {
  return <span>{JSON.stringify(props)}</span>;
};
const Smart: FC<SmartProps> = (props) => {
  return <span>{JSON.stringify(props)}</span>;
};

describe('PowerTableDataLayout', () => {
  it('renders a one cell table', () => {
    const layout: TPowerTableDataLayout = [
      {
        headerRowSpan: 1,
        smartRowRowSpan: 0,
        firstRow: 0,
        lastRow: 0,
        rest: [],
        restColumns: [],
        type: {
          kind: 'number',
          unit: null,
        },
        value: F(1),
      },
    ];
    render(
      <table data-testid="onecell">
        <tbody>
          <PowerTableDataLayout layout={layout} Header={Header} Smart={Smart} />
        </tbody>
      </table>
    );
    const result = screen.getByTestId('onecell');
    expect(prettyDOM(result, Infinity, { highlight: false }))
      .toMatchInlineSnapshot(`
      "<table
        data-testid=\\"onecell\\"
      >
        <tbody>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
        </tbody>
      </table>"
    `);
  });

  it('renders an un-groupable one-column multi-cell table', () => {
    const layout: TPowerTableDataLayout = [
      {
        headerRowSpan: 1,
        smartRowRowSpan: 0,
        firstRow: 0,
        lastRow: 0,
        value: F(1),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
        restColumns: [],
      },
      {
        headerRowSpan: 1,
        smartRowRowSpan: 0,
        firstRow: 1,
        lastRow: 1,
        value: F(2),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
        restColumns: [],
      },
      {
        headerRowSpan: 1,
        smartRowRowSpan: 0,
        firstRow: 2,
        lastRow: 2,
        value: F(3),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
        restColumns: [],
      },
    ];
    render(
      <table data-testid="onecell">
        <tbody>
          <PowerTableDataLayout layout={layout} Header={Header} Smart={Smart} />
        </tbody>
      </table>
    );
    const result = screen.getByTestId('onecell');
    expect(prettyDOM(result, Infinity, { highlight: false }))
      .toMatchInlineSnapshot(`
      "<table
        data-testid=\\"onecell\\"
      >
        <tbody>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"3\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
        </tbody>
      </table>"
    `);
  });

  it('lays out a groupable one-column multi-cell table', () => {
    const layout: TPowerTableDataLayout = [
      {
        headerRowSpan: 1,
        smartRowRowSpan: 0,
        firstRow: 0,
        lastRow: 0,
        type: {
          kind: 'number',
          unit: null,
        },
        value: F(1),
        rest: [],
        restColumns: [],
      },
      {
        headerRowSpan: 1,
        smartRowRowSpan: 0,
        firstRow: 1,
        lastRow: 1,
        value: F(2),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
        restColumns: [],
      },
    ];
    render(
      <table data-testid="onecell">
        <tbody>
          <PowerTableDataLayout layout={layout} Header={Header} Smart={Smart} />
        </tbody>
      </table>
    );
    const result = screen.getByTestId('onecell');
    expect(prettyDOM(result, Infinity, { highlight: false }))
      .toMatchInlineSnapshot(`
      "<table
        data-testid=\\"onecell\\"
      >
        <tbody>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
        </tbody>
      </table>"
    `);
  });

  it('renders a un-groupable two-column multi-cell table', () => {
    const layout: TPowerTableDataLayout = [
      {
        headerRowSpan: 3,
        smartRowRowSpan: 1,
        firstRow: 0,
        lastRow: 2,
        value: F(1),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [
          {
            headerRowSpan: 1,
            smartRowRowSpan: 0,
            firstRow: 0,
            lastRow: 0,
            value: F(4),
            type: {
              kind: 'number',
              unit: null,
            },
            rest: [],
            restColumns: [],
          },
        ],
        restColumns: [
          {
            type: {
              kind: 'number',
              unit: null,
            },
            value: [F(4)],
          },
        ],
      },
      {
        headerRowSpan: 3,
        smartRowRowSpan: 1,
        firstRow: 3,
        lastRow: 5,
        value: F(2),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [
          {
            headerRowSpan: 1,
            smartRowRowSpan: 0,
            firstRow: 3,
            lastRow: 3,
            value: F(5),
            type: {
              kind: 'number',
              unit: null,
            },
            rest: [],
            restColumns: [],
          },
        ],
        restColumns: [
          {
            type: {
              kind: 'number',
              unit: null,
            },
            value: [F(5)],
          },
        ],
      },
      {
        headerRowSpan: 3,
        smartRowRowSpan: 1,
        firstRow: 6,
        lastRow: 8,
        value: F(3),
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [
          {
            headerRowSpan: 1,
            smartRowRowSpan: 0,
            firstRow: 6,
            lastRow: 6,
            value: F(6),
            type: {
              kind: 'number',
              unit: null,
            },
            rest: [],
            restColumns: [],
          },
        ],
        restColumns: [
          {
            type: {
              kind: 'number',
              unit: null,
            },
            value: [F(6)],
          },
        ],
      },
    ];
    render(
      <table data-testid="onecell">
        <tbody>
          <PowerTableDataLayout layout={layout} Header={Header} Smart={Smart} />
        </tbody>
      </table>
    );
    const result = screen.getByTestId('onecell');
    expect(prettyDOM(result, Infinity, { highlight: false }))
      .toMatchInlineSnapshot(`
      "<table
        data-testid=\\"onecell\\"
      >
        <tbody>
          <tr>
            <th
              rowspan=\\"3\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"4\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              colspan=\\"1\\"
              rowspan=\\"1\\"
            >
              <span>
                {\\"columns\\":[{\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":[{\\"s\\":\\"1\\",\\"n\\":\\"4\\",\\"d\\":\\"1\\"}]}]}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"3\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"5\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              colspan=\\"1\\"
              rowspan=\\"1\\"
            >
              <span>
                {\\"columns\\":[{\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":[{\\"s\\":\\"1\\",\\"n\\":\\"5\\",\\"d\\":\\"1\\"}]}]}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"3\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"3\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              rowspan=\\"1\\"
            >
              <span>
                {\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":{\\"s\\":\\"1\\",\\"n\\":\\"6\\",\\"d\\":\\"1\\"}}
              </span>
            </th>
          </tr>
          <tr>
            <th
              colspan=\\"1\\"
              rowspan=\\"1\\"
            >
              <span>
                {\\"columns\\":[{\\"type\\":{\\"kind\\":\\"number\\",\\"unit\\":null},\\"value\\":[{\\"s\\":\\"1\\",\\"n\\":\\"6\\",\\"d\\":\\"1\\"}]}]}
              </span>
            </th>
          </tr>
        </tbody>
      </table>"
    `);
  });
});
