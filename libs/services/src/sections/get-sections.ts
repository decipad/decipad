import { User, UserSectionResourceRecord } from '@decipad/backendtypes';
import tables, { allPages } from '@decipad/tables';

interface GetSectionsProps {
  user?: User;
  workspaceId: string;
}

export const getSections = async ({
  user,
  workspaceId,
}: GetSectionsProps): Promise<UserSectionResourceRecord[]> => {
  const data = await tables();
  const query = {
    IndexName: 'byUserAndWorkspace',
    KeyConditionExpression:
      'user_id = :user_id and workspace_id = :workspace_id',
    ExpressionAttributeValues: {
      ':user_id': user?.id || 'null',
      ':workspace_id': workspaceId,
    },
  };

  const sections: UserSectionResourceRecord[] = [];

  for await (const section of allPages(data.usersectionsresources, query)) {
    if (section) {
      sections.push(section);
    }
  }

  return sections;
};
