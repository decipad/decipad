import assert from 'assert';
import tables from '../../../tables';
import handle from '../../../queues/handler';

export const handler = handle(userTaggedResourcesChangesHandler);

async function userTaggedResourcesChangesHandler(
  event: TableRecordChanges<UserTaggedResourceRecord>
) {
  const { table, action, args } = event;

  console.log('userTaggedResourcesChangesHandler', { table, action, args });

  assert.equal(table, 'usertaggedresources');

  if (action === 'put') {
    await handleUserTaggedResourceCreate(args);
  } else if (action === 'delete') {
    await handleUserTaggedResourceDelete(args);
  }
}

async function handleUserTaggedResourceCreate(
  userTaggedResource: UserTaggedResourceRecord
) {
  const data = await tables();

  const userTagId = `/workspaces/${userTaggedResource.workspace_id}/users/${userTaggedResource.user_id}/tags/${userTaggedResource.tag}`;

  const userTag = await data.usertags.get({ id: userTagId });
  if (!userTag) {
    const newUserTag = {
      id: userTagId,
      workspace_id: userTaggedResource.workspace_id,
      user_id: userTaggedResource.user_id,
      tag: userTaggedResource.tag,
    };

    console.log('will create user tag', newUserTag);
    await data.usertags.put(newUserTag);
  }
}

async function handleUserTaggedResourceDelete({ id }: TableRecordIdentifier) {
  console.log('handleUserTaggedResourceDelete', id);
  const userTag = parseUserTaggedResourceId(id);

  const data = await tables();
  const hasMore =
    (
      await data.usertaggedresources.query({
        IndexName: 'byUserAndTag',
        KeyConditionExpression: 'user_id = :user_id and tag = :tag',
        FilterExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':user_id': userTag.user_id,
          ':tag': userTag.tag,
          ':workspace_id': userTag.workspace_id,
        },
        Select: 'COUNT',
      })
    ).Count > 0;

  if (!hasMore) {
    const userTagId = `/workspaces/${userTag.workspace_id}/users/${userTag.user_id}/tags/${userTag.tag}`;
    console.log(
      'handleUserTaggedResourceDelete. Deleting user tag with id',
      userTagId
    );
    await data.usertags.delete({ id: userTagId });
  }
}

function parseUserTaggedResourceId(id: string): UserTagRecord {
  const parts = id.split('/').slice(1);
  return {
    id,
    workspace_id: parts[1],
    user_id: parts[3],
    tag: parts[5],
  };
}
