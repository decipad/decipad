import { ELEMENT_TABLE_INPUT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Table } from '../../components';

export const createInteractiveTablePlugin = createPluginFactory({
  key: 'INTERACTIVE_TABLE_PLUGIN',
  type: ELEMENT_TABLE_INPUT,
  component: Table,
  isVoid: true,
});
