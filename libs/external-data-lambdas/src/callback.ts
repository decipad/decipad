import { provider as externalDataProvider } from '@decipad/externaldata';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import type {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyResultV2 as HttpResponse,
} from 'aws-lambda';
import { getDefined } from '@decipad/utils';
import { saveExternalKey } from './save-keys';
import { decodeState } from './state';
import { checkNotebookOrWorkspaceAccess } from './checkAccess';
import { app } from '@decipad/backend-config';

export const callback = async (
  event: APIGatewayProxyEvent
): Promise<HttpResponse> => {
  const { code, state: stringState } = getDefined(event.queryStringParameters);
  const config = app();

  if (!stringState || !code) {
    return {
      statusCode: 302,
      headers: {
        Location: config.urlBase,
      },
    };
  }

  const state = decodeState(stringState);

  const data = await tables();
  const externalDataSource = await data.externaldatasources.get({
    id: state.externalDataId,
  });
  if (!externalDataSource) {
    throw Boom.notFound();
  }

  const user = await checkNotebookOrWorkspaceAccess({
    workspaceId: externalDataSource.workspace_id,
    notebookId: externalDataSource.padId,
    event,
    permissionType: 'READ',
  });

  if (!user) {
    throw Boom.forbidden();
  }

  const provider = getDefined(
    externalDataProvider(externalDataSource.provider),
    `no such provider: ${externalDataSource.provider}`
  );

  const acccessTokenResponse = await provider.getAccessToken(code);

  externalDataSource.isProcessing = false;
  externalDataSource.externalId = acccessTokenResponse.resourceId;
  externalDataSource.dataSourceName = acccessTokenResponse.resourceName;
  await data.externaldatasources.put(externalDataSource);

  await saveExternalKey({
    externalDataSource,
    userId: user.id,
    tokenType: acccessTokenResponse.tokenType,
    accessToken: acccessTokenResponse.accessToken,
    refreshToken: acccessTokenResponse.refreshToken,
    expiredAt: acccessTokenResponse.expiresAt,
  });

  return {
    statusCode: 302,
    headers: {
      Location: state.completionUrl,
    },
  };
};
