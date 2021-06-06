import { __awaiter } from "tslib";
import assert from 'assert';
import handle from '../../../lib/queues/handler';
import { isAuthorized } from '../../../lib/authorization';
import { notifyOne } from '../../../lib/pubsub';
import tables from '../../../lib/tables';
export const handler = handle(permissionsChangesHandler);
function permissionsChangesHandler(event) {
    return __awaiter(this, void 0, void 0, function* () {
        const { table, action, args } = event;
        assert.equal(table, 'permissions');
        const { userId, resourceType } = parsePermissionId(args.id);
        if (((action === 'put' && args.resource_type === 'workspaces') || resourceType === 'workspaces') &&
            ((action === 'put' && args.user_id !== 'null') || userId !== 'null')) {
            yield handleWorkspaces(event);
        }
        else if (((action === 'put' && args.resource_type === 'pads') || resourceType === 'pads') &&
            ((action === 'put' && args.user_id !== 'null') || userId !== 'null')) {
            yield handlePads(event);
        }
        if (event.action === 'delete') {
            yield handleDelete(args);
        }
        else if (event.action === 'put') {
            if (args.user_id === 'null' && args.role_id !== 'null') {
                yield handlePutWithNoUser(args);
            }
            else if (args.resource_type === 'roles') {
                yield handlePutWithUserAndRoleResource(args);
            }
        }
    });
}
function handlePutWithUserAndRoleResource({ resource_id: roleId, user_id, }) {
    return __awaiter(this, void 0, void 0, function* () {
        const data = yield tables();
        let lastKey = null;
        do {
            const q = {
                IndexName: 'byUserAndRole',
                KeyConditionExpression: 'user_id = :user_id and role_id = :role_id',
                ExpressionAttributeValues: {
                    ':role_id': roleId,
                    ':user_id': 'null',
                },
            };
            if (lastKey) {
                q.ExclusiveStartKey = lastKey;
            }
            const rolePermissionsResult = yield data.permissions.query(q);
            const rolePermissions = rolePermissionsResult.Items;
            lastKey = rolePermissionsResult.LastEvaluatedKey;
            for (const p of rolePermissions) {
                const permissionId = `/users/${user_id}/roles/${roleId}${p.resource_uri}`;
                const newPermission = {
                    id: permissionId,
                    resource_type: p.resource_type,
                    resource_uri: p.resource_uri,
                    resource_id: p.resource_id,
                    user_id,
                    given_by_user_id: p.given_by_user_id,
                    type: p.type,
                    role_id: roleId,
                    parent_resource_uri: p.parent_resource_uri,
                    parent_permission_id: p.id,
                    can_comment: p.can_comment,
                };
                yield data.permissions.put(newPermission);
            }
        } while (lastKey);
    });
}
function handlePutWithNoUser({ role_id }) {
    return __awaiter(this, void 0, void 0, function* () {
        const data = yield tables();
        const userIdsInRole = (yield data.permissions.query({
            IndexName: 'byResource',
            KeyConditionExpression: 'resource_uri = :resource_uri',
            ExpressionAttributeValues: {
                ':resource_uri': `/roles/${role_id}`,
            },
        })).Items
            .filter((p) => p.user_id !== 'null')
            .map((p) => p.user_id);
        let lastKey = null;
        do {
            const q = {
                IndexName: 'byUserAndRole',
                KeyConditionExpression: 'user_id = :user_id and role_id = :role_id',
                ExpressionAttributeValues: {
                    ':role_id': role_id,
                    ':user_id': 'null',
                },
            };
            if (lastKey) {
                q.ExclusiveStartKey = lastKey;
            }
            const rolePermissionsResult = yield data.permissions.query(q);
            const rolePermissions = rolePermissionsResult.Items;
            lastKey = rolePermissionsResult.LastEvaluatedKey;
            for (const userId of userIdsInRole) {
                for (const p of rolePermissions) {
                    const permissionId = `/users/${userId}/roles/${role_id}${p.resource_uri}`;
                    const existingPermission = yield data.permissions.get({
                        id: permissionId,
                    });
                    if (!existingPermission) {
                        const newPermission = {
                            id: permissionId,
                            resource_type: p.resource_type,
                            resource_uri: p.resource_uri,
                            resource_id: p.resource_id,
                            user_id: userId,
                            given_by_user_id: p.given_by_user_id,
                            type: p.type,
                            role_id,
                            parent_resource_uri: p.parent_resource_uri,
                            parent_permission_id: p.id,
                            can_comment: p.can_comment,
                        };
                        yield data.permissions.put(newPermission);
                    }
                }
            }
        } while (lastKey);
    });
}
function handleDelete({ id }) {
    return __awaiter(this, void 0, void 0, function* () {
        const { userId, roleId } = parsePermissionId(id);
        if (userId !== 'null' || roleId === 'null') {
            return;
        }
        const data = yield tables();
        const userIdsInRole = (yield data.permissions.query({
            IndexName: 'byResource',
            KeyConditionExpression: 'resource_uri = :resource_uri',
            ExpressionAttributeValues: {
                ':resource_uri': `/roles/${roleId}`,
            },
        })).Items
            .filter((p) => p.user_id !== 'null')
            .map((p) => p.user_id);
        const rolePermissions = (yield data.permissions.query({
            IndexName: 'byParentPermission',
            KeyConditionExpression: 'parent_permission_id = :parent_permission_id',
            ExpressionAttributeValues: {
                ':parent_permission_id': id,
            },
        })).Items;
        for (const userId of userIdsInRole) {
            for (const p of rolePermissions) {
                const permissionId = `/users/${userId}/roles/${roleId}${p.resource_uri}`;
                yield data.permissions.delete({ id: permissionId });
            }
        }
    });
}
function handleWorkspaces(event) {
    return __awaiter(this, void 0, void 0, function* () {
        const { action, args } = event;
        const { userId, resourceType, resourceId } = parsePermissionId(args.id);
        const user = { id: userId };
        if (action === 'delete') {
            // check if user is no longer authorized to access workspace
            const resource = `/${resourceType}${resourceId ? `/${resourceId}` : ''}`;
            if (!(yield isAuthorized(resource, user))) {
                yield notifyOne(user, 'workspacesChanged', {
                    removed: [resourceId],
                });
            }
        }
        else if (resourceId) {
            const data = yield tables();
            const workspace = yield data.workspaces.get({ id: resourceId });
            yield notifyOne(user, 'workspacesChanged', {
                added: [workspace],
            });
        }
    });
}
function handlePads(event) {
    return __awaiter(this, void 0, void 0, function* () {
        const { action, args } = event;
        const { userId, resourceType, resourceId } = parsePermissionId(args.id);
        const user = { id: userId };
        if (action === 'delete') {
            // check if user is no longer authorized to access workspace
            const resource = `/${resourceType}${resourceId ? `/${resourceId}` : ''}`;
            if (!(yield isAuthorized(resource, user))) {
                yield notifyOne(user, 'padsChanged', {
                    removed: [resourceId],
                });
            }
        }
        else if (resourceId) {
            const data = yield tables();
            const pad = yield data.pads.get({ id: resourceId });
            yield notifyOne(user, 'padsChanged', {
                added: [pad],
            });
        }
    });
}
function parsePermissionId(id) {
    const parts = id.split('/');
    assert.equal(parts[1], 'users');
    assert.equal(parts[3], 'roles');
    return {
        userId: parts[2],
        roleId: parts[4],
        resourceType: parts[5],
        resourceId: parts.slice(6).join('/'),
    };
}
//# sourceMappingURL=index.js.map