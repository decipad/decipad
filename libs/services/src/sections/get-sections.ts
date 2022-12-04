import { SectionRecord, User } from '@decipad/backendtypes';
import tables, { paginate } from '@decipad/tables';
import { byDesc } from '@decipad/utils';

interface GetSectionsProps {
  user?: User;
  workspaceId: string;
}

export const getSections = async ({
  user,
  workspaceId,
}: GetSectionsProps): Promise<SectionRecord[]> => {
  const data = await tables();

  const filterExpression = 'parent_resource_uri = :parent_resource_uri';

  const query = {
    IndexName: 'byUserId',
    KeyConditionExpression:
      'user_id = :user_id and resource_type = :resource_type',
    FilterExpression: filterExpression,
    ExpressionAttributeValues: {
      ':user_id': user?.id || 'null',
      ':resource_type': 'sections',
      ':parent_resource_uri': `/workspaces/${workspaceId}`,
    },
  };
  console.log(query);
  const paged = await paginate(
    data.permissions,
    query,
    { maxItems: 1000 },
    (perm) => perm.resource_id
  );
  const { items: sectionsIds } = paged;
  let items: SectionRecord[] = [];
  for (let i = 0; i < sectionsIds.length; i += 99) {
    const sectionIdsSlice = sectionsIds.slice(i, i + 99);
    // eslint-disable-next-line no-await-in-loop
    const sliceItems = await data.sections.batchGet(sectionIdsSlice);
    items = items.concat(sliceItems);
  }
  return items.sort(byDesc('createdAt'));
};
