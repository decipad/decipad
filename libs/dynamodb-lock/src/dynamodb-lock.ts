import { promisify } from 'util';
import { DocumentClient } from 'aws-sdk/clients/dynamodb';
import {
  VersionedDataTables,
  VersionedTableRecord,
} from '@decipad/backendtypes';
import { getDefined } from '@decipad/utils';

type WithLockUserFunction<T> = (
  record: T | undefined
) => Promise<Omit<T, 'version'>>;

export async function withLock<RecordType extends VersionedTableRecord>(
  docs: DocumentClient,
  tableName: keyof VersionedDataTables
) {
  const getDoc = promisify(docs.get.bind(docs));
  const putDoc = promisify(docs.put.bind(docs));

  return async function _withLock(
    id: string,
    fn: WithLockUserFunction<RecordType>
  ): Promise<void> {
    console.log('getting doc...');
    let record: RecordType | undefined;
    try {
      record = (
        await getDoc({
          TableName: tableName,
          Key: { id },
          ConsistentRead: true,
        })
      ).Item;
    } catch (err) {
      if (err.code !== 'ResourceNotFoundException') {
        throw err;
      }
      // record wasn't found, continue...
    }

    console.log('got record:', record);
    const previousVersion = record == null ? 0 : Number(record._version);
    const returnedRecord = getDefined(
      await fn(record),
      'withLock function must return record'
    );
    console.log('returned record:', returnedRecord);
    const newRecord = {
      ...returnedRecord,
      _version: previousVersion + 1,
    };
    try {
      console.log('WRITING...', newRecord, previousVersion);
      const expectPreviousVersion = previousVersion > 0;
      const conditionExpression = expectPreviousVersion
        ? '_version = :version'
        : 'attribute_not_exists(id)';
      const expressionAttributeValues = expectPreviousVersion
        ? {
            ':version': { N: previousVersion },
          }
        : undefined;
      const ret = await putDoc({
        TableName: tableName,
        Item: newRecord,
        ConditionExpression: conditionExpression,
        ReturnValues: 'ALL_OLD',
        ExpressionAttributeValues: expressionAttributeValues,
      });
      console.log('WROTE', ret.Attributes);
    } catch (err) {
      if (err.code === 'SHIIIIIT') {
        // retry
        await _withLock(id, fn);
        return;
      }

      throw err;
    }
  };
}
