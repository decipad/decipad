import { PadRecord, PagedResult, PageInput, User } from '@decipad/backendtypes';
import tables, { paginate } from '@decipad/tables';
import { byDesc } from '@decipad/utils';

interface GetNotebooksProps {
  user?: User;
  workspaceId: string;
  page: PageInput;
  filters: { archived?: boolean };
}

const outputPad = (pad: PadRecord): PadRecord => {
  return {
    ...pad,
    createdAt: Number(pad.createdAt) * 1000,
  };
};

export const getNotebooks = async ({
  user,
  workspaceId,
  page,
  filters,
}: GetNotebooksProps): Promise<PagedResult<PadRecord>> => {
  const data = await tables();

  const filterExpression = 'parent_resource_uri = :parent_resource_uri';
  const archived = !filters.archived;

  const query = {
    IndexName: 'byUserId',
    KeyConditionExpression:
      'user_id = :user_id and resource_type = :resource_type',
    FilterExpression: filterExpression,
    ExpressionAttributeValues: {
      ':user_id': user?.id || 'null',
      ':resource_type': 'pads',
      ':parent_resource_uri': `/workspaces/${workspaceId}`,
    },
  };

  // fixme: im broken cause archived meta information
  //        is not stored in permission level, but pad level
  //        however this query is at permission not pad level
  //
  // this is how all sites end up with broken pagination.
  //
  const paged = await paginate(
    data.permissions,
    query,
    page,
    (perm) => perm.resource_id
  );
  const { items: notebookIds } = paged;
  let items: PadRecord[] = [];
  for (let i = 0; i < notebookIds.length; i += 99) {
    const notebookIdsSlice = notebookIds.slice(i, i + 99);
    // eslint-disable-next-line no-await-in-loop
    const sliceItems = await data.pads.batchGet(notebookIdsSlice);
    items = items.concat(sliceItems);
  }

  const sortedItems = items
    // this breaks pagination
    .filter((i) => {
      return i.archived !== archived;
    })
    .sort(byDesc('createdAt'));

  return {
    ...paged,

    items: sortedItems.map(outputPad),
  };
};
