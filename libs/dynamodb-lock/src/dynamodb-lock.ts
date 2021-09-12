import {
  BaseDataTables,
  VersionedDataTables,
  VersionedTableRecord,
} from '@decipad/backendtypes';
import { getDefined } from '@decipad/utils';

type WithLockUserFunction<T> = (record: T | undefined) => Promise<T>;

export async function withLock<RecordType extends VersionedTableRecord>(
  tables: VersionedDataTables & BaseDataTables,
  tableName: keyof VersionedDataTables
) {
  return async function _withLock(
    id: string,
    fn: WithLockUserFunction<RecordType>
  ): Promise<void> {
    const record = (await tables.doc.get({
      TableName: tableName,
      Key: { id },
    })) as RecordType | undefined;
    const previousVersion = record == null ? 0 : record.version;
    const newRecord = getDefined(
      await fn(record),
      'with lock function must return record'
    );
    newRecord.version = previousVersion + 1;
    try {
      await tables.doc.put({
        TableName: tableName,
        Item: newRecord,
        ConditionExpression:
          'attribute_not_exists(version) or version = :version',
        ExpressionAttributeValues: {
          version: previousVersion,
        },
      });
    } catch (err) {
      if (err.code !== 'TODO') {
        throw err;
      }
      // retry
      await _withLock(id, fn);
    }
  };
}
