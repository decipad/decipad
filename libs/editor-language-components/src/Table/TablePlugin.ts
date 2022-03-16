import { ELEMENT_TABLE_INPUT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Table } from './Table';

export const createTablePlugin = createPluginFactory({
  key: 'TABLE_PLUGIN',
  type: ELEMENT_TABLE_INPUT,
  isElement: true,
  component: Table,
  isVoid: true,
});
