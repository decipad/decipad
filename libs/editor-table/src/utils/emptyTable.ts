import { TableInfo } from '../hooks/useTable';

export const emptyTable = (): TableInfo => ({
  name: '',
  columns: [],
  headers: [],
  formulas: [],
  rowCount: 0,
});
