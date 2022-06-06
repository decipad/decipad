import { createEditor } from '../utils/createEditor';
import { setGlobalEditor } from './setGlobal';
import '@decipad/editor-table/plugins/createNormalizeTablesPlugin.spec';

setGlobalEditor(createEditor());
