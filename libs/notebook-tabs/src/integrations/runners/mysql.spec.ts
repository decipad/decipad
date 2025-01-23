import { it, expect, describe, beforeEach } from 'vitest';
import { SQLRunner } from './mysql';

describe('Returns the ID of variables used in the query', () => {
  let runner: SQLRunner = {} as any;
  beforeEach(() => {
    runner = new SQLRunner('id', { runner: {}, padId: 'pad-id', filters: [], importer: {} });
  });

  it('returns no IDs if no variables are used', () => {
    runner.setOptions({ runner: { query: 'SELECT * FROM TABLE;' } });
    expect(runner.getUsedVariableIds()).toHaveLength(0);
  });

  it.todo('returns the IDs of all variables used');
})
