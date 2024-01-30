import { DocSyncEditor } from '@decipad/docsync';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { dequal } from '@decipad/utils';
import { useEffect, useMemo, useState } from 'react';
import { debounce, filter, interval, throttle } from 'rxjs';
import { Doc, applyUpdate } from 'yjs';

export interface Props {
  readonly notebookId: string;
  readonly docsync: DocSyncEditor | undefined;
}

/**
 * Hook to determine if we have unpublished changes.
 *
 * - We do this by taking the `initialState` from graphql, and parsing it into JSON array.
 * - Then we check every 2000 seconds on editor changes if these are equal
 * - Return that boolean value
 *
 * @note it uses `useGetNotebookMetaQuery`. So be careful where you use it.
 */
export function useHasUnpublishedChanges({
  notebookId,
  docsync,
}: Props): boolean {
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);

  //
  // Used in components where `useGetNotebookMetaQuery` is already used
  // So this should come from cache and cause no further suspense barriers hits.
  //
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  //
  // Get the snapshot data for the published version of the notebook.
  // And turn it into an array for us to check equality later on.
  //
  const publishedState: any[] | undefined = useMemo(() => {
    if (!meta.data?.getPadById?.isPublic) {
      return undefined;
    }

    const publishedSnapshot = meta.data?.getPadById?.snapshots.find(
      (s) => s.snapshotName === 'Published 1'
    );

    if (docsync == null || publishedSnapshot?.data == null) {
      return [];
    }

    const doc = new Doc();
    applyUpdate(doc, Buffer.from(publishedSnapshot.data, 'base64'));

    return doc.getArray().toJSON();
  }, [
    docsync,
    meta.data?.getPadById?.isPublic,
    meta.data?.getPadById?.snapshots,
  ]);

  useEffect(() => {
    if (docsync == null) {
      return;
    }

    //
    // Debounce. Make sure our function starts 100ms after event is piped, so docsync.children is all updated.
    // Throttle. Don't run this more than once per 1000ms
    //
    // This mix makes sure that our UI is super responsive because our debounce is very low.
    // But still efficient because of the throttle.
    //
    const anyChangeDelayedSubn = docsync.events.pipe(
      debounce(() => interval(100)),
      throttle(() => interval(1000)),
      filter((e) => e.type === 'any-change')
    );

    const s = anyChangeDelayedSubn.subscribe(() => {
      if (publishedState == null) {
        return;
      }
      setHasUnpublishedChanges(!dequal(docsync.children, publishedState));
    });

    // Fire once when use effect is first called.
    docsync.events.next({ type: 'any-change' });

    return () => {
      s.unsubscribe();
    };
  }, [docsync, publishedState]);

  return hasUnpublishedChanges;
}
