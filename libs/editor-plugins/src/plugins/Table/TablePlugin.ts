import { ELEMENT_TABLE_INPUT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Table } from '../../plate-components';

export const createTablePlugin = createPluginFactory({
  key: ELEMENT_TABLE_INPUT,
  type: ELEMENT_TABLE_INPUT,
  isElement: true,
  component: Table,
  isVoid: true,
});
