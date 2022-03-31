import { handleRequest } from '@decipad/discord-decipadlanguage-lambda';
import handle from '../handle';

export const handler = handle(async (event) => {
  const response = await handleRequest(event);

  return {
    statusCode: 200,
    body: response ? JSON.stringify(response) : null,
  };
});
