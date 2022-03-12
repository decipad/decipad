import { createPluginFactory } from '@udecode/plate';
import { Table } from '../../components';
import { ELEMENT_TABLE_INPUT } from '../../elements';

export const createInteractiveTablePlugin = createPluginFactory({
  key: 'INTERACTIVE_TABLE_PLUGIN',
  type: ELEMENT_TABLE_INPUT,
  component: Table,
  isVoid: true,
});
