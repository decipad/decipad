import { renderNotebook } from '@decipad/server-side-rendering';
import handle from '../handle';

export const handler = handle(async (req) => {
  console.log(req);
  const notebookId = (req.pathParameters ?? {}).notebookid;
  return {
    statusCode: 200,
    body: await renderNotebook({ notebookId }),
  };
});
