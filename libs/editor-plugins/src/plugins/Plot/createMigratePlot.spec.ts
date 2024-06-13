import { createMyPlateEditor } from '@decipad/editor-types';
import { createMigratePlotPlugin } from './createMigratePlot';

const editor = createMyPlateEditor({
  plugins: [createMigratePlotPlugin()],
});

describe('spec tests', () => {
  it('migrates old plot to new spec', () => {
    editor.children = [
      {
        children: [
          {
            text: '',
          },
        ],
        id: 'ES7z17-Msh_R0aJZmZmFP',
        type: 'plot',
        title: 'Table 9 Bar Simple',
        sourceVarName: 'exprRef_JUmkupotEfOVRJ3mrWagC',
        xColumnName: 'Column1',
        yColumnName: 'Column2',
        markType: 'bar',
        thetaColumnName: '',
        sizeColumnName: '',
        colorColumnName: 'Column1',
        colorScheme: 'multicolor_yellow',
        y2ColumnName: 'Column3BigLabelSizeTestingColumn3BigLabelSizeTesting',
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "arcVariant": "simple",
          "barVariant": "grouped",
          "children": Array [
            Object {
              "text": "",
            },
          ],
          "colorColumnName": "Column1",
          "colorScheme": "multicolor_yellow",
          "grid": true,
          "groupByX": false,
          "id": "ES7z17-Msh_R0aJZmZmFP",
          "lineVariant": "simple",
          "markType": "bar",
          "orientation": "horizontal",
          "schema": "jun-2024",
          "showDataLabel": false,
          "sizeColumnName": "",
          "sourceVarName": "exprRef_JUmkupotEfOVRJ3mrWagC",
          "startFromZero": true,
          "thetaColumnName": "",
          "title": "Table 9 Bar Simple",
          "type": "plot",
          "xColumnName": "Column1",
          "y2ColumnName": "Column3BigLabelSizeTestingColumn3BigLabelSizeTesting",
          "yColumnChartTypes": Array [],
          "yColumnName": "Column2",
          "yColumnNames": Array [
            "Column2",
            "Column3BigLabelSizeTestingColumn3BigLabelSizeTesting",
          ],
        },
      ]
    `);
  });

  it('simple-monthly-revenue-report', () => {
    editor.children = [
      {
        children: [
          {
            text: '',
          },
        ],
        id: 'CDTeCltdYDmDGLJPCqsBC',
        type: 'plot',
        title: 'Revenue By Month',
        sourceVarName: 'exprRef_IznRNH9oWPzprLcHSSw7y',
        xColumnName: 'Date',
        yColumnName: 'Revenue',
        markType: 'bar',
        thetaColumnName: '',
        sizeColumnName: '',
        colorColumnName: 'Date',
        y2ColumnName: 'None',
        colorScheme: 'multicolor_orange',
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "arcVariant": "simple",
          "barVariant": "grouped",
          "children": Array [
            Object {
              "text": "",
            },
          ],
          "colorColumnName": "Date",
          "colorScheme": "multicolor_orange",
          "grid": true,
          "groupByX": false,
          "id": "CDTeCltdYDmDGLJPCqsBC",
          "lineVariant": "simple",
          "markType": "bar",
          "orientation": "horizontal",
          "schema": "jun-2024",
          "showDataLabel": false,
          "sizeColumnName": "",
          "sourceVarName": "exprRef_IznRNH9oWPzprLcHSSw7y",
          "startFromZero": true,
          "thetaColumnName": "",
          "title": "Revenue By Month",
          "type": "plot",
          "xColumnName": "Date",
          "y2ColumnName": "None",
          "yColumnChartTypes": Array [],
          "yColumnName": "Revenue",
          "yColumnNames": Array [
            "Revenue",
          ],
        },
      ]
    `);
  });

  it('meet Decipad! Learn the basics', () => {
    editor.children = [
      {
        children: [
          {
            text: '',
          },
        ],
        type: 'plot',
        title: 'Chart',
        sourceVarName: 'Routes',
        xColumnName: 'Name',
        yColumnName: 'Distance',
        markType: 'bar',
        thetaColumnName: '',
        sizeColumnName: '',
        colorColumnName: 'Name',
        colorScheme: '',
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "arcVariant": "simple",
          "barVariant": "grouped",
          "children": Array [
            Object {
              "text": "",
            },
          ],
          "colorColumnName": "Name",
          "colorScheme": "multicolor_orange",
          "grid": true,
          "groupByX": false,
          "lineVariant": "simple",
          "markType": "bar",
          "orientation": "horizontal",
          "schema": "jun-2024",
          "showDataLabel": false,
          "sizeColumnName": "",
          "sourceVarName": "Routes",
          "startFromZero": true,
          "thetaColumnName": "",
          "title": "Chart",
          "type": "plot",
          "xColumnName": "Name",
          "yColumnChartTypes": Array [],
          "yColumnName": "Distance",
          "yColumnNames": Array [
            "Distance",
          ],
        },
      ]
    `);
  });

  it('throws ?', () => {
    editor.children = [
      {
        children: [
          {
            text: '',
          },
        ],
        type: 'plot',
        title: 'Chart',
        sourceVarName: 'Routes',
        xColumnName: 'Name',
        yColumnName: 'Distance',
        markType: 'bar',
        thetaColumnName: '',
        sizeColumnName: '',
        colorColumnName: 'Name',
        colorScheme: '',
        yColumnNames: [],
        yColumnChartTypes: ['bar'],
        id: 'k8ZbdTSZBVSU2F7_j1j9y',
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "arcVariant": "simple",
          "barVariant": "grouped",
          "children": Array [
            Object {
              "text": "",
            },
          ],
          "colorColumnName": "Name",
          "colorScheme": "multicolor_orange",
          "grid": true,
          "groupByX": false,
          "id": "k8ZbdTSZBVSU2F7_j1j9y",
          "lineVariant": "simple",
          "markType": "bar",
          "orientation": "horizontal",
          "schema": "jun-2024",
          "showDataLabel": false,
          "sizeColumnName": "",
          "sourceVarName": "Routes",
          "startFromZero": true,
          "thetaColumnName": "",
          "title": "Chart",
          "type": "plot",
          "xColumnName": "Name",
          "yColumnChartTypes": Array [
            "bar",
          ],
          "yColumnName": "Distance",
          "yColumnNames": Array [
            "Distance",
          ],
        },
      ]
    `);
  });
});
