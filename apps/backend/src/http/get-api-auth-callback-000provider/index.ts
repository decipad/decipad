import Auth from '@architect/shared/auth-flow';
import { HttpRequest } from '@architect/functions';

const auth = Auth();

exports.handler = async (req: HttpRequest) => {
  return await auth(req);
};
