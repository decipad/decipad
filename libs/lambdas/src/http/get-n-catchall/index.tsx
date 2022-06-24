import { HttpRequest } from '@architect/functions';
import { AppWithMeta } from '@decipad/frontend';
import { createAuthHandler, testUserAuth } from '../../auth-flow';

export const handler = async (req: HttpRequest) => {
  <AppWithMeta />;
};
