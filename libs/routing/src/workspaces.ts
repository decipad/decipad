import { route, stringParser } from 'typesafe-routes';

const createNew = route('/create-new', {}, {});
const edit = route('/edit', {}, {});
const archived = route('/archived', {}, {});

const workspace = route(
  '/:workspaceId',
  { workspaceId: stringParser },
  { createNew, edit, archived }
);

export default route('/w', {}, { workspace });
