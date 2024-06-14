import { route, stringParser } from 'typesafe-routes';

export default route(
  '/pay/:cs/:workspaceId/:plan',
  { cs: stringParser, workspaceId: stringParser, plan: stringParser },
  {}
);
