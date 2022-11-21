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

  let filterExpression = 'parent_resource_uri = :parent_resource_uri';

  if (filters.archived) {
    filterExpression += ' AND archived = :archived';
  } else {
    filterExpression +=
      ' AND (NOT attribute_exists (#archived) OR archived = :archived) ';
  }

  const query = {
    IndexName: 'byUserId',
    KeyConditionExpression:
      'user_id = :user_id and resource_type = :resource_type',
    FilterExpression: filterExpression,
    ExpressionAttributeValues: {
      ':user_id': user?.id || 'null',
      ':archived': !!filters.archived,
      ':resource_type': 'pads',
      ':parent_resource_uri': `/workspaces/${workspaceId}`,
    },
    ExpressionAttributeNames: {
      '#archived': 'archived',
    },
  };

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
  const sortedItems = items.sort(byDesc('createdAt'));
  return {
    ...paged,
    items: sortedItems.map(outputPad),
  };
};
