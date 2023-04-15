import { noop } from '@decipad/utils';
import { DocumentClient } from 'aws-sdk/clients/dynamodb';
import { debug } from './debug';

const localEnvs = ['development', 'testing'];
const nodeEnv = process.env.NODE_ENV || 'development';
const isLocalDevelopment = localEnvs.includes(nodeEnv);

console.log('isLocalDevelopment:', isLocalDevelopment, process.env.NODE_ENV);

// local dev version of batchDelete
// this must be different because apparently our
// emulation of DynamoDB does not support batched delete requests
const localBatchDelete = (
  db: DocumentClient,
  tableName: string,
  selectors: Array<{ id: string; seq?: string }>
): Promise<void> => {
  debug('localBatchDelete', { tableName, selectors });
  return Promise.all(
    selectors.map((selector) =>
      db.delete({
        TableName: tableName,
        Key: selector,
      })
    )
  ).then(noop);
};

const realBatchDelete = async (
  db: DocumentClient,
  tableName: string,
  selectors: Array<{ id: string; seq?: string }>
): Promise<void> => {
  debug('realBatchDelete', { tableName, selectors });
  const query: DocumentClient.BatchWriteItemInput = {
    RequestItems: {
      [tableName]: selectors.map((selector) => ({
        DeleteRequest: {
          Key: selector,
        },
      })),
    },
  };
  await db.batchWrite(query).promise();
};

export const batchDelete = isLocalDevelopment
  ? localBatchDelete
  : realBatchDelete;
