import {
  ELEMENT_TABLE_INPUT,
  ELEMENT_TR,
  ELEMENT_TH,
  ELEMENT_TD,
} from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Table } from '../components';
import { createNormalizeTablesPlugin } from './createNormalizeTablesPlugin';

export const createInteractiveTablePlugin = createPluginFactory({
  key: ELEMENT_TABLE_INPUT,
  isVoid: true,
  isElement: true,
  component: Table,
  plugins: [
    createNormalizeTablesPlugin(),
    {
      key: ELEMENT_TR,
      isElement: true,
      deserializeHtml: {
        rules: [{ validNodeName: 'TR' }],
      },
    },
    {
      key: ELEMENT_TD,
      isElement: true,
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
