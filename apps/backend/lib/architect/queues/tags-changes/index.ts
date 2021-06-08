import assert from 'assert';
import tables from '../../../tables';
import handle from '../../../queues/handler';
import allPages from '../../../tables/all-pages';
import parseResourceUri from '../../../utils/parse-resource-uri';

export const handler = handle(tagsChangesHandler);

async function tagsChangesHandler(event: TableRecordChanges<TagRecord>) {
  const { table, action, args } = event;

  assert.equal(table, 'tags');

  console.log('tagsChangesHandler', table, action, args);

  if (action === 'put') {
    await handleTagCreate(args);
  }
}

async function handleTagCreate(tag: TagRecord) {
  const data = await tables();

  const resource = parseResourceUri(tag.resource_uri);
  assert.equal(resource.type, 'pads');

  const pad = await data.pads.get({ id: resource.id });
  if (!pad) {
    return;
  }

  const workspaceId = pad.workspace_id;

  const query = {
    IndexName: 'byResource',
    KeyConditionExpression: 'resource_uri = :resource_uri',
    FilterExpression: 'user_id <> :user_id',
    ExpressionAttributeValues: {
      ':resource_uri': tag.resource_uri,
      ':user_id': 'null'
    },
  };

  for await (const perm of allPages(data.permissions, query)) {
    console.log('tagsChangesHandler: perm:', perm);
    const newUserTaggedResource = {
      id: `/workspaces/${workspaceId}/users/${perm.user_id}/tags/${tag.tag}`,
      user_id: perm.user_id,
      tag: tag.tag,
      workspace_id: workspaceId,
      resource_uri: perm.resource_uri,
    };

    await data.usertaggedresources.put(newUserTaggedResource);
  }

}