'use strict';
const arc = require('@architect/functions');
const assert = require('assert');
const handle = require('@architect/shared/queues/handler');

exports.handler = handle(permissionsChangesHandler);

async function permissionsChangesHandler(event) {
  const { table, action, args } = event;

  assert.equal(table, 'permissions');
  if (action === 'delete') {
    // TODO
    await handleDelete(args);
  } else if (action === 'put') {
    await handlePut(args);
  }
}

function handleDelete({ id }) {
  console.log('delete', id);
}

async function handlePut(args) {
  const { user_id, role_id } = args;

  if (user_id !== 'null' || role_id === 'null') {
    return;
  }

  const data = await arc.tables();

  const userIdsInRole = (
    await data.permissions.query({
      IndexName: 'byResource',
      KeyConditionExpression: 'resource_uri = :resource_uri',
      ExpressionAttributeValues: {
        ':resource_uri': `/roles/${role_id}`,
      },
    })
  ).Items.filter((p) => p.user_id !== 'null').map((p) => p.user_id);

  const rolePermissions = (
    await data.permissions.query({
      IndexName: 'byUserAndRole',
      KeyConditionExpression: 'user_id = :user_id and role_id = :role_id',
      ExpressionAttributeValues: {
        ':role_id': role_id,
        ':user_id': 'null',
      },
    })
  ).Items;

  for (const userId of userIdsInRole) {
    for (const p of rolePermissions) {
      const newPermission = {
        id: `/users/${userId}/roles/${role_id}${p.resource_uri}`,
        resource_type: p.resource_type,
        resource_uri: p.resource_uri,
        resource_id: p.resource_id,
        user_id: userId,
        given_by_user_id: p.given_by_user_id,
        type: p.type,
        role_id,
        parent_resource_uri: p.parent_resource_uri,
        can_comment: p.can_comment,
      };
      await data.permissions.put(newPermission);
    }
  }
}
