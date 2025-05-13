import { parseBody } from '@decipad/backend-utils';
import handle from '../handle';
import { z } from 'zod';
import { queryWorkspace } from 'libs/backend-data-lake/src/services/queryWorkspace';

const bodyValidate = z.object({
  query: z.string(),
  workspaceId: z.string(),
});

export const handler = handle(async (event) => {
  const body = await parseBody(event);

  const { query, workspaceId } = bodyValidate.parse(body);

  try {
    const result = await queryWorkspace(workspaceId, {
      query,
      time: +new Date(),
    });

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
