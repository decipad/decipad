import {
  ELEMENT_TABLE,
  ELEMENT_TR,
  ELEMENT_TH,
  ELEMENT_TD,
} from '@decipad/editor-types';
import {
  createPluginFactory,
  TableRowElement,
  TableCellElement,
} from '@udecode/plate';
import { Table } from '../components';

export const createTablePlugin = createPluginFactory({
  key: ELEMENT_TABLE,
  isVoid: true,
  isElement: true,
  component: Table,
  plugins: [
    {
      key: ELEMENT_TR,
      isElement: true,
      component: TableRowElement,
      deserializeHtml: {
        rules: [{ validNodeName: 'TR' }],
      },
    },
    {
      key: ELEMENT_TD,
      isElement: true,
      component: TableCellElement,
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
      component: TableCellElement,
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
