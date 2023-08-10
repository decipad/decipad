import {
  GetNotebookByIdDocument,
  GetNotebookByIdQuery,
  GraphCacheConfig,
  Pad,
  WithTypename,
} from '../generated';

type OptimisticTypes = NonNullable<GraphCacheConfig['optimistic']>;

export const OptimisticResolvers: OptimisticTypes = {
  /**
   * Optimistically resolve an update pad call. This must return a full PAD, and not a fragment.
   * Hence why we do so many cache lookups.
   *
   * The value of this optimistic mutation, is only kept in cache until the real mutation returns, at
   * which point the state is updated to the real one.
   *
   * @see https://formidable.com/open-source/urql/docs/graphcache/normalized-caching/
   */
  updatePad(vars, cache) {
    const pad = cache.readQuery<GetNotebookByIdQuery>({
      query: GetNotebookByIdDocument,
      variables: {
        id: vars.id,
      },
    });

    const snapshots = cache.resolve(
      { __typename: 'Pad', id: vars.id },
      'snapshots'
    ) as Pad['snapshots'] | null;

    const padConnectionParams = cache.resolve(
      { __typename: 'Pad', id: vars.id },
      'padConnectionParams'
    ) as Pad['padConnectionParams'] | null;

    const tags = cache.resolve({ __typename: 'Pad', id: vars.id }, 'tags') as
      | Pad['tags']
      | null;

    const workspace = cache.resolve(
      { __typename: 'Pad', id: vars.id },
      'workspace'
    ) as Pad['workspace'] | null;

    const name = pad?.getPadById?.name || '';

    const updatePadReturn: WithTypename<Pad> = {
      __typename: 'Pad',
      id: vars.id as string,
      ...pad?.getPadById,
      ...vars.pad,
      name,
      snapshots: snapshots ?? [],
      attachments: [],
      access: {},
      padConnectionParams: padConnectionParams || {
        token: '',
        url: '',
      },
      tags: tags ?? [],
      workspace,
    };

    return updatePadReturn;
  },
};
