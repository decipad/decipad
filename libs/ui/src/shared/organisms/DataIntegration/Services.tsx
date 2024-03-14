import {
  ExternalDataSourceFragmentFragment,
  useCreateExternalDataSourceMutation,
} from '@decipad/graphql-client';
import { FC } from 'react';

interface ServicesProps {
  readonly workspaceId: string;
}

/**
 * Connect to various OAuth services
 *
 * So far:
 * - Notion
 */
export const Services: FC<ServicesProps> = ({ workspaceId }) => {
  const [, createDataSource] = useCreateExternalDataSourceMutation();

  function OnAuth(externalData: ExternalDataSourceFragmentFragment) {
    window.location.replace(
      `${window.location.origin}/api/externaldatasources/${externalData.id}/auth?redirect_url=${window.location.origin}/api/externaldatasources/callback`
    );
  }

  async function OnConnectNotion() {
    const res = await createDataSource({
      dataSource: {
        externalId: 'notion',
        name: 'Notion Connection',
        provider: 'notion',

        workspaceId,
      },
    });

    const externalData = res.data?.createExternalDataSource;

    if (externalData == null) {
      throw new Error('External data returned null');
    }

    OnAuth(externalData);
  }

  return (
    <div>
      <button onClick={OnConnectNotion}>Notion</button>
    </div>
  );
};
