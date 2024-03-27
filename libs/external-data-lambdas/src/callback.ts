import { provider as externalDataProvider } from '@decipad/externaldata';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyResultV2 as HttpResponse,
} from 'aws-lambda';
import { OAuth2 } from 'oauth';
import { getDefined } from '@decipad/utils';
import { getOAuthResponse } from './promisify-oauth';
import { saveExternalKey } from './save-keys';
import { decodeState } from './state';
import { checkNotebookOrWorkspaceAccess } from './checkAccess';

async function saveExternalResourceName(
  externalDataId: string,
  name: string
): Promise<void> {
  const data = await tables();

  const datasource = await data.externaldatasources.get({ id: externalDataId });
  if (datasource == null) {
    throw new Error('External data source could not be found');
  }

  datasource.name = name;

  await data.externaldatasources.put(datasource);
}

export const callback = async (
  event: APIGatewayProxyEvent
): Promise<HttpResponse> => {
  const { code, state: stringState } = getDefined(event.queryStringParameters);

  if (!stringState || !code) {
    return {
      statusCode: 401,
      body: 'missing parameters',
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

  if (!externalDataSource.isProcessing) {
    return {
      statusCode: 200,
      body: 'updated',
    };
  }

  const provider = getDefined(
    externalDataProvider(externalDataSource.provider),
    `no such provider: ${externalDataSource.provider}`
  );

  const authorizationUrl = new URL(provider.authorizationUrl);
  const authorizePath = authorizationUrl.pathname;
  const accessTokenPath = new URL(provider.accessTokenUrl).pathname;

  externalDataSource.isProcessing = false;
  await data.externaldatasources.put(externalDataSource);

  if (provider.type === 'notion') {
    const { accessToken, resourceName, workspaceId } =
      await provider.getAccessToken(code);

    const existingExternalData = await data.externaldatasources.query({
      IndexName: 'byExternalId',
      KeyConditionExpression: 'externalId = :externalId',
      ExpressionAttributeValues: {
        ':externalId': workspaceId,
      },
    });

    console.log(existingExternalData.Items);

    if (existingExternalData.Items.length > 1) {
      throw new Error(
        'Database is in bad state - Multiple external data with same externalId'
      );
    }

    //
    // If true, then external, then we have `updated` connection.
    // Because the notion workspaceId is the same as the existing
    // externalData.externalId
    //
    // A brand new externalDataSource will have externalId as nanoid.
    //
    // So lets:
    //
    // 1) Delete the temporary external data source we created in `auth.ts`.
    // 2) Update the key to the new access token.
    //
    if (existingExternalData.Items.length === 1) {
      await data.externaldatasources.delete({ id: externalDataSource.id });

      const existingData = existingExternalData.Items[0];

      await saveExternalKey({
        externalDataSource: existingData,
        user,
        tokenType: 'Bearer',
        accessToken,
      });

      return {
        statusCode: 302,
        headers: {
          Location: state.completionUrl,
        },
      };
    }

    if (resourceName != null) {
      await saveExternalResourceName(state.externalDataId, resourceName);
    }

    await saveExternalKey({
      externalDataSource,
      user,
      tokenType: 'Bearer',
      accessToken,
    });

    externalDataSource.externalId = workspaceId;
    await data.externaldatasources.put(externalDataSource);

    return {
      statusCode: 302,
      headers: {
        Location: state.completionUrl,
      },
    };
  }

  const oauth2Client = new OAuth2(
    provider.clientId,
    provider.clientSecret,
    authorizationUrl.origin,
    authorizePath,
    accessTokenPath,
    provider.headers ?? {}
  );

  return getOAuthResponse(
    oauth2Client,
    code,
    provider,
    externalDataSource,
    user,
    state
  );
};
