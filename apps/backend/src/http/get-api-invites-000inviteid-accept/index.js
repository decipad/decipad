import { __awaiter } from "tslib";
import tables from '../../../lib//tables';
import handle from '../../../lib/handle';
import auth from '../../../lib/auth';
const permissionTypesToLevels = {
    READ: 0,
    WRITE: 1,
    ADMIN: 2,
};
export const handler = handle((event) => __awaiter(void 0, void 0, void 0, function* () {
    const { user } = yield auth(event);
    if (!user) {
        return {
            statusCode: 403,
            body: 'Forbidden',
        };
    }
    const data = yield tables();
    const ids = event.pathParameters.inviteid.split(',');
    const returns = yield Promise.all(ids.map((inviteId) => __awaiter(void 0, void 0, void 0, function* () {
        const invite = yield data.invites.get({ id: inviteId });
        if (!invite) {
            return {
                statusCode: 404,
                body: 'Invite not found',
            };
        }
        if (invite.user_id !== user.id) {
            return {
                statusCode: 403,
                body: 'Forbidden',
            };
        }
        const resource = invite.resource_uri ||
            `/${invite.resource_type}/${invite.resource_id}`;
        const permissionId = invite.permission_id;
        const oldPermission = yield data.permissions.get({ id: permissionId });
        if (!oldPermission ||
            firstPermissionTypeSmallerThanSecond(oldPermission.type, invite.permission)) {
            const newPermission = {
                id: permissionId,
                resource_uri: resource,
                resource_type: invite.resource_type,
                resource_id: invite.resource_id,
                role_id: invite.role_id,
                user_id: user.id,
                type: invite.permission,
                given_by_user_id: invite.invited_by_user_id,
                parent_resource_uri: invite.parent_resource_uri || null,
                can_comment: invite.can_comment || false,
            };
            yield data.permissions.put(newPermission);
        }
        yield data.invites.delete({ id: invite.id });
        return;
    })));
    const errorReturns = returns.filter((ret) => ret && ret.statusCode !== 201);
    if (errorReturns.length > 0) {
        return errorReturns[0];
    }
    return {
        statusCode: 201,
    };
}));
function firstPermissionTypeSmallerThanSecond(perm1, perm2) {
    const level1 = permissionTypesToLevels[perm1];
    const level2 = permissionTypesToLevels[perm2];
    return level1 < level2;
}
//# sourceMappingURL=index.js.map