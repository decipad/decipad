import assert from 'assert';
import tables from '../../../tables';
import handle from '../../../queues/handler';

export const handler = handle(userTaggedResourcesChangesHandler);

async function userTaggedResourcesChangesHandler(event: TableRecordChanges<UserTaggedResourceRecord>) {
  const { table, action, args } = event;

  assert.equal(table, 'usertaggedresources');

  console.log('userTaggedResourcesChangesHandler', table, action, args);

  if (action === 'put') {
    await handleUserTaggedResourceCreate(args);
  }
}

async function handleUserTaggedResourceCreate(userTaggedResource: UserTaggedResourceRecord) {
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
    console.log('CREATING USER TAG', newUserTag);

    await data.usertags.put(newUserTag);
  }
}