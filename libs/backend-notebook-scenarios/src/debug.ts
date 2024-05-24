import createDebug from 'debug';

const BASE = '@decipad/backend-notebook-scenarios';

export const debug = createDebug(BASE);

export const createSubDebug = (suffix: string) =>
  createDebug(`${BASE}/${suffix}`);
