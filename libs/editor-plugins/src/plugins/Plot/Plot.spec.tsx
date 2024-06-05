import type { PlotElement } from '@decipad/editor-types';
<<<<<<< HEAD
import { ELEMENT_PLOT, PlotDefaultColorScheme } from '@decipad/editor-types';
import { N } from '@decipad/number';
=======
import { ELEMENT_PLOT } from '@decipad/editor-types';
import {
  getRemoteComputer,
  type NotebookResults,
  type SerializedType,
} from '@decipad/remote-computer';
>>>>>>> main
import {
  AnnotationsProvider,
  ComputerContextProvider,
  TestResultsProvider,
} from '@decipad/react-contexts';
import type { NotebookResults, SerializedType } from '@decipad/remote-computer';
import { render } from '@testing-library/react';
import { Plate, PlateContent } from '@udecode/plate-common';
import { createRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { BrowserRouter } from 'react-router-dom';
import Plot from './Plot';

interface PlotWithProvidersParams {
  element?: Partial<PlotElement>;
  blockResults?: NotebookResults['blockResults'];
}

const tableType: SerializedType = {
  kind: 'table',
  indexName: 'index',
  columnTypes: [
    { kind: 'string' },
    { kind: 'date', date: 'year' },
    { kind: 'date', date: 'month' },
    { kind: 'date', date: 'day' },
    { kind: 'date', date: 'hour' },
    { kind: 'date', date: 'minute' },
    { kind: 'date', date: 'second' },
    { kind: 'date', date: 'millisecond' },
    { kind: 'number', unit: null },
  ],
  columnNames: [
    'index',
    'date-year',
    'date-month',
    'date-day',
    'date-hour',
    'date-minute',
    'date-second',
    'date-millisecond',
    'simple-number',
  ],
};

const tableData = [
  ['label 1', 'label 2', 'label 3'], // index
  [100n, 200n, 300n], // date-year
  [100n, 200n, 300n], // date-month
  [100n, 200n, 300n], // date-day
  [100n, 200n, 300n], // date-hour
  [100n, 200n, 300n], // date-minute
  [100n, 200n, 300n], // date-second
  [100n, 200n, 300n], // date-millisecond
  [N(1), N(2), N(3)], // simple-number
];

const PlotWithProviders = ({
  element: _element = {},
  blockResults = {},
}: PlotWithProvidersParams) => {
  const element: PlotElement = {
    id: 'block-id',
    type: ELEMENT_PLOT,
    sourceVarName: '',
    markType: 'bar',
    xColumnName: '',
    sizeColumnName: '',
    orientation: 'horizontal',
    barVariant: 'grouped',
    lineVariant: 'area',
    arcVariant: 'simple',
    grid: true,
    startFromZero: true,
    groupByX: true,
    showDataLabel: false,
    yColumnNames: [],
    colorScheme: PlotDefaultColorScheme,
    children: [
      {
        text: '',
      },
    ],
    ..._element,
  };

  return (
    <AnnotationsProvider
      value={{
        annotations: [],
        setAnnotations: () => {},
        articleRef: { current: null },
        scenarioId: null,
        expandedBlockId: null,
        handleExpandedBlockId: () => {},
        permission: 'WRITE',
      }}
    >
      <DndProvider backend={HTML5Backend}>
        <BrowserRouter>
          <TestResultsProvider blockResults={blockResults}>
            <ComputerContextProvider computer={getRemoteComputer()}>
              <Plate>
                <PlateContent />
                <Plot
                  attributes={{
                    'data-slate-node': 'element',
                    ref: createRef(),
                  }}
                  element={element}
                />
              </Plate>
            </ComputerContextProvider>
          </TestResultsProvider>
        </BrowserRouter>
      </DndProvider>
    </AnnotationsProvider>
  );
};

it('shows nothing if no var has been selected', async () => {
  const { queryByRole } = render(<PlotWithProviders />);
  expect(await queryByRole('graphics-document')).toBeNull();
});

it('shows nothing if var has been selected but no data', async () => {
  const { queryByRole } = render(
    <PlotWithProviders
      element={{ sourceVarName: 'varName' }}
    ></PlotWithProviders>
  );
  expect(await queryByRole('graphics-document')).toBeNull();
});

it('shows a plot if has data and options', async () => {
  const blockId = 'block-id';
  const { queryByRole } = render(
    <PlotWithProviders
      element={{ sourceVarName: 'varName' }}
      blockResults={{
        [blockId]: {
          type: 'computer-result',
          id: blockId,
          result: {
            type: tableType,
            value: tableData,
          },
          epoch: 1n,
        },
      }}
    />
  );
  expect(await queryByRole('graphics-document')).toBeDefined();
});
