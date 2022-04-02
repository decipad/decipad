import {
  ELEMENT_TABLE,
  ELEMENT_TR,
  ELEMENT_TH,
  ELEMENT_TD,
} from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Table, TableRow, TableCell, TableHeaderCell } from '../components';
import { createNormalizeTablesPlugin } from './createNormalizeTablesPlugin';
import { createPreventEnterToCreateCellPlugin } from './createPreventEnterToCreateCellPlugin';

export const createTablePlugin = createPluginFactory({
  key: ELEMENT_TABLE,
  isElement: true,
  component: Table,
  deserializeHtml: {
    rules: [{ validNodeName: 'TABLE' }],
  },
  plugins: [
    createPreventEnterToCreateCellPlugin(),
    createNormalizeTablesPlugin(),
    {
      key: ELEMENT_TR,
      isElement: true,
      component: TableRow,
      deserializeHtml: {
        rules: [{ validNodeName: 'TR' }],
      },
    },
    {
      key: ELEMENT_TD,
      isElement: true,
      component: TableCell,
      deserializeHtml: {
        attributeNames: ['rowspan', 'colspan'],
        rules: [{ validNodeName: 'TD' }],
      },
      props: ({ element }) => ({
        nodeProps: {
          colSpan: element?.attributes?.colspan,
          rowSpan: element?.attributes?.rowspan,
        },
      }),
    },
    {
      key: ELEMENT_TH,
      isElement: true,
      component: TableHeaderCell,
      deserializeHtml: {
        attributeNames: ['rowspan', 'colspan'],
        rules: [{ validNodeName: 'TH' }],
      },
      props: ({ element }) => ({
        nodeProps: {
          colSpan: element?.attributes?.colspan,
          rowSpan: element?.attributes?.rowspan,
        },
      }),
    },
  ],
});
