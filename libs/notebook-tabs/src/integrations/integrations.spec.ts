import { describe, it, expect } from 'vitest';
import { createIntegrationManager } from './integrations';

describe('Inserting / Updating intergrations', () => {
  it("performs an action if integration hasn't been ran before", () => {
    const blockIds: Array<string> = [];

    const { insertIntegration } = createIntegrationManager(
      (block) => {
        blockIds.push(block.id);
      },
      () => {}
    );

    insertIntegration({
      id: 'my-block-id',
      timeOfLastRun: Date.now().toString(),
    } as any);

    expect(blockIds).toMatchObject(['my-block-id']);
  });

  it("doesn't perform an action if the timeOfLastRun is the same", () => {
    const blockIds: Array<string> = [];

    const { insertIntegration } = createIntegrationManager(
      (block) => {
        blockIds.push(block.id);
      },
      () => {}
    );

    // Run it once to get the Map inside `createIntegrationManager` up to date.

    const date = Date.now().toString();

    insertIntegration({
      id: 'my-block-id',
      timeOfLastRun: date,
    } as any);
    expect(blockIds).toMatchObject(['my-block-id']);

    insertIntegration({
      id: 'my-block-id',
      timeOfLastRun: date,
    } as any);
    expect(blockIds).toMatchObject(['my-block-id']);
  });

  it('re-runs action if timeOfLastRun changes', () => {
    const blockIds: Array<string> = [];

    const { insertIntegration } = createIntegrationManager(
      (block) => {
        blockIds.push(block.id);
      },
      () => {}
    );

    // Run it once to get the Map inside `createIntegrationManager` up to date.
    const date = Date.now();

    insertIntegration({
      id: 'my-block-id',
      timeOfLastRun: date.toString(),
    } as any);
    expect(blockIds).toMatchObject(['my-block-id']);

    const newDate = date + 1000;

    insertIntegration({
      id: 'my-block-id',
      timeOfLastRun: newDate.toString(),
    } as any);

    expect(blockIds).toMatchObject(['my-block-id', 'my-block-id']);
  });
});

