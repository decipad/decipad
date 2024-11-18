/* eslint-disable no-console */
import tables from '@decipad/tables';
import { notFound } from '@hapi/boom';
import { dataLakeId } from '../utils/dataLakeId';
import { googleBigQueryRootClient } from './googleBigQueryRootClient';
import { googleIamRootClient } from './googleIamClient';

export const createDataLake = async ({
  workspaceId,
}: {
  workspaceId: string;
}) => {
  // check if the workspace exists
  const data = await tables();
  const workspace = await data.workspaces.get({ id: workspaceId });
  if (!workspace) {
    throw notFound('Workspace not found');
  }

  const dataSetId = dataLakeId(workspaceId);

  // create the data lake
  await data.datalakes.put({
    id: dataSetId,
    state: 'pending',
  });

  // create data set for data lake
  const bqClient = googleBigQueryRootClient();
  await bqClient.createDataset(dataSetId);

  // create Google Cloud service account
  const iamClient = googleIamRootClient();
  const iamServiceAcount = await iamClient.createServiceAccount(workspaceId);
  await iamClient.createServiceAccountPolicyAndBinding(
    iamServiceAcount,
    dataSetId
  );

  // create access key for service account
  const key = await iamClient.createServiceAccountKey(iamServiceAcount);
  console.log('created key:', key);

  await data.datalakes.put({
    id: dataSetId,
    state: 'ready',
    credentials: key.privateKeyData,
  });
};
