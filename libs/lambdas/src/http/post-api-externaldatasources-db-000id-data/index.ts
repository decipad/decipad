import { runUserQuery } from '@decipad/backend-external-db';
import { getDefined } from '@decipad/utils';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import handle from '../handle';
import { ExternalDataSourceRecord } from '../../types';

const fetchExternalDataSource = async (
  id: string
): Promise<ExternalDataSourceRecord | undefined> => {
  const data = await tables();
  return data.externaldatasources.get({ id });
};

export const handler = handle(async (event) => {
  const externalDataSourceId = getDefined(getDefined(event.pathParameters).id);
  const externalDataSource = await fetchExternalDataSource(
    externalDataSourceId
  );
  if (!externalDataSource) {
    throw Boom.notFound(
      `Could not find external data source with id ${externalDataSourceId}`
    );
  }
  let { body } = event;
  if (event.isBase64Encoded && body) {
    body = Buffer.from(body, 'base64').toString('utf8');
  }
  if (!body) {
    throw Boom.badRequest('no query found on body');
  }
  return {
    statusCode: 200,
    body: JSON.stringify(
      await runUserQuery(externalDataSource.externalId, body)
    ),
  };
});
