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

    /** We have to cheat a little. The genereated types say we must return a `Pad`.
     * But in reality, `updatePad` returns a fragment, so need need to completely
     * fullful the type.
     */
    const updatePadReturn: WithTypename<Pad> = {
      __typename: 'Pad',
      ...pad?.getPadById,
      ...vars.pad,
    } as WithTypename<Pad>;

    return updatePadReturn;
  },
};
