import { parseBody } from '@decipad/backend-utils';
import handle from '../handle';
import { z } from 'zod';
import { queryWorkspace } from 'libs/backend-data-lake/src/services/queryWorkspace';

const bodyValidate = z.object({
  query: z.string(),
  workspaceId: z.string(),
});

export const handler = handle(async (event) => {
  console.info('🚀 ~ handler ~ inside ai tools:', event);
  const body = await parseBody(event);

  const { query, workspaceId } = bodyValidate.parse(body);

  console.info('🚀 ~ handler ~ query:', query);
  console.info('🚀 ~ handler ~ workspaceId:', workspaceId);

  try {
    const result = await queryWorkspace(workspaceId, {
      query,
      time: +new Date(),
    });

    console.info('🚀 ~ handler ~ result:', result);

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
