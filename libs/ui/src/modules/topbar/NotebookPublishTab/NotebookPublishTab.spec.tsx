import { PublishedVersionName } from '@decipad/interfaces';
import { noop } from '@decipad/utils';
import { render } from '@testing-library/react';
import { ComponentProps } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import createFetch from 'vitest-fetch-mock';
import { NotebookPublishTab } from './NotebookPublishTab';

describe('NotebookPublishingPopUp organism', () => {
  const fetch = createFetch(vi);

  beforeAll(() => {
    fetch.enableMocks();
  });

  afterAll(() => {
    fetch.disableMocks();
  });
  it('should render the notebook popup with no changes to publish and the published toggle on', async () => {
    const props: ComponentProps<typeof NotebookPublishTab> = {
      onPublish: async () => {},
      currentSnapshot: {
        createdAt: '2022-12-17T03:24:00',
        updatedAt: '2022-12-17T03:34:00',
        snapshotName: PublishedVersionName.Published,
      },
      buildLink: () => 'https://decipad.com/notebook/nbid',
      publishedVersionState: 'unpublished-changes',
      notebookName: 'notebook',
      isPremium: false,
      publishingState: 'PRIVATE',
      isAdmin: true,
      onUpdatePublish: () => noop as any,
      onAddAlias: () => noop as any,
      onUpsertAlias: () => noop as any,
      onRemoveAlias: () => noop as any,

      notebookId: 'id',
      allowDuplicate: true,
      onUpdateAllowDuplicate: async () => {},
    };

    const { queryByTestId } = render(
      <NotebookPublishTab {...props}></NotebookPublishTab>
    );

    expect(queryByTestId('publish-changes')).toBeNull();
  });
});
