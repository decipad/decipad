import { it, expect } from 'vitest';
import { createIntegrationManager } from './Integrations';
import { getComputer } from '@decipad/computer';

const computer = getComputer();

it("performs an action if integration hasn't been ran before", () => {
  const blockIds: Array<string> = [];

  const processIntegration = createIntegrationManager(
    'id',
    computer,
    (_, __, c) => {
      blockIds.push(c.id);
    }
  );

  processIntegration({
    id: 'my-block-id',
    timeOfLastRun: Date.now().toString(),
  } as any);

  expect(blockIds).toMatchObject(['my-block-id']);
});

it("doesn't perform an action if the timeOfLastRun is the same", () => {
  const blockIds: Array<string> = [];

  const processIntegration = createIntegrationManager(
    'id',
    computer,
    (_, __, c) => {
      blockIds.push(c.id);
    }
  );

  // Run it once to get the Map inside `createIntegrationManager` up to date.

  const date = Date.now().toString();

  processIntegration({
    id: 'my-block-id',
    timeOfLastRun: date,
  } as any);
  expect(blockIds).toMatchObject(['my-block-id']);

  processIntegration({
    id: 'my-block-id',
    timeOfLastRun: date,
  } as any);
  expect(blockIds).toMatchObject(['my-block-id']);
});

it('re-runs action if timeOfLastRun changes', () => {
  const blockIds: Array<string> = [];

  const processIntegration = createIntegrationManager(
    'id',
    computer,
    (_, __, c) => {
      blockIds.push(c.id);
    }
  );

  // Run it once to get the Map inside `createIntegrationManager` up to date.
  const date = Date.now();

  processIntegration({
    id: 'my-block-id',
    timeOfLastRun: date.toString(),
  } as any);
  expect(blockIds).toMatchObject(['my-block-id']);

  const newDate = date + 1000;

  processIntegration({
    id: 'my-block-id',
    timeOfLastRun: newDate.toString(),
  } as any);

  expect(blockIds).toMatchObject(['my-block-id', 'my-block-id']);
});

