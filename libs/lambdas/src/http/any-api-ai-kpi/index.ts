import { parseBody } from '@decipad/backend-utils';
import handle from '../handle';
import { z } from 'zod';
import { queryWorkspace } from 'libs/backend-data-lake/src/services/queryWorkspace';
import { resource } from '@decipad/backend-resources';
import { QueryRecord } from '@decipad/backendtypes';
import Mustache from 'mustache';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';

const bodyValidate = z.object({
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  granularity: z.string().optional(),
  workspaceId: z.string(),
});

export const queryKpi = (
  kpi: QueryRecord,
  startDate: string,
  endDate: string,
  granularity?: string
) => {
  const queryWithVariables = Mustache.render(kpi.query, {
    FilterStartDate: startDate,
    FilterEndDate: endDate,
    FilterInterval: granularity ?? kpi.granularity,
  });
  console.log('🚀 ~ queryWithVariables:', queryWithVariables);

  return queryWorkspace(kpi.workspace_id, {
    query: queryWithVariables,
    time: +new Date(),
  });
};

const workspaces = resource('workspace');

export const handler = handle(async (event, user) => {
  const body = await parseBody(event);
  console.log('🚀 ~ handler ~ body:', body);

  const { name, startDate, endDate, granularity, workspaceId } =
    bodyValidate.parse(body);

  const data = await tables();
  console.log('🚀 ~ handler ~ data:', data);

  const { Items } = await data.queries.query({
    IndexName: 'byWorkspace',
    KeyConditionExpression: 'workspace_id = :workspace_id',
    FilterExpression: '#name = :name',
    ExpressionAttributeValues: {
      ':workspace_id': workspaceId,
      ':name': name,
    },
    ExpressionAttributeNames: {
      '#name': 'name',
    },
  });

  const kpiRecord = Items[0];

  if (kpiRecord == null) {
    throw Boom.notFound('Could not find KPI');
  }

  await workspaces.expectAuthorized({
    recordId: kpiRecord.workspace_id,
    minimumPermissionType: 'READ',
    user,
  });

  try {
    const result = await queryKpi(kpiRecord, startDate, endDate, granularity);

    return {
      statusCode: 200,
      body: JSON.stringify({
        result,
      }),
    };
  } catch (error) {
    console.error('🚀 ~ error in lambda:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
});
