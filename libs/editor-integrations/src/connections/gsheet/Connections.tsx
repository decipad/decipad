import { FC } from 'react';
import { ConnectionProps } from '../types';
import { useCreateExternalDataSourceMutation } from '@decipad/graphql-client';
import { nanoid } from 'nanoid';
import { TEMP_CONNECTION_NAME } from '@decipad/frontend-config';
import { OptionsList } from '@decipad/ui';
import { getExternalDataAuthUrl } from '../../utils';
import { useWorkspaceConnections } from '../../hooks';

function onAuth(externalDataId: string) {
  window.location.replace(getExternalDataAuthUrl(externalDataId));
}

export const Connections: FC<ConnectionProps> = ({
  workspaceId,
  externalData,
  setExternalData,
}) => {
  const conn = useWorkspaceConnections(workspaceId, 'gsheets');

  const [, createDataSource] = useCreateExternalDataSourceMutation();

  async function onConnectIntegration() {
    const res = await createDataSource({
      dataSource: {
        externalId: nanoid(),
        provider: 'gsheets',
        workspaceId,

        name: TEMP_CONNECTION_NAME,
      },
    });

    const newExternalData = res.data?.createExternalDataSource;

    if (newExternalData == null) {
      throw new Error('External data returned null');
    }

    onAuth(newExternalData.id);
  }

  return (
    <OptionsList
      name={externalData?.name}
      label="Select Google Connection"
      selections={conn}
      extraOption={{
        callback: onConnectIntegration,
        label: '+ Add New Connection',
      }}
      onSelect={setExternalData}
    />
  );
};
