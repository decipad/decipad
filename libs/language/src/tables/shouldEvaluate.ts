import type { TRealm } from '../interpreter/types';

/** If the typecheck failed, we don't execute */
export const shouldEvaluate = (
  realm: TRealm,
  tableName: string,
  columnName: string
) => {
  const type = realm.inferContext.stack.getNamespaced([tableName, columnName]);
  return type != null && type.errorCause == null;
};
