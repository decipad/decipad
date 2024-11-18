import express from 'express';
import bodyParser from 'body-parser';
import { z } from 'zod';
import { unauthorized } from '@hapi/boom';
import { getAuthenticatedUser } from '@decipad/services/authentication';
import { expectAuthorized } from '@decipad/services/authorization';
import { createDataLake } from '../services/createDataLake';

export const routes = (mountPoint: string): express.Application => {
  const app = express();

  const router = express.Router();
  app.use(bodyParser.json());
  app.use(mountPoint, router);

  const putBody = z.object({
    workspaceId: z.string(),
  });

  router.post('/datalakes', async (req, res) => {
    // creates a data lake
    const createRequest = putBody.parse(req.body);
    console.log(createRequest);

    // checks for permissions
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw unauthorized('Unauthorized');
    }

    await expectAuthorized({
      resource: `/workspaces/${createRequest.workspaceId}`,
      user,
      minimumPermissionType: 'ADMIN',
    });

    await createDataLake({
      workspaceId: createRequest.workspaceId,
    });

    res.send('ok');
  });

  return app;
};
