import express from 'express';
import bodyParser from 'body-parser';
import { z } from 'zod';
import { authenticate } from '@decipad/services/authentication';

export const routes = (mountPoint: string): express.Application => {
  const app = express();

  const router = express.Router();
  app.use(bodyParser.json());
  app.use(mountPoint, router);

  const putBody = z.object({
    workspaceId: z.string(),
    name: z.string(),
  });

  router.post('/datalakes', async (req, res) => {
    // creates a data lake
    // checks for permissions
    const createRequest = putBody.parse(req.body);
    console.log(createRequest);

    await authenticate(req);
    res.send('ok');
  });

  return app;
};
