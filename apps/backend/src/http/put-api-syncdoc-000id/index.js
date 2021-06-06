import { __awaiter } from "tslib";
import Automerge from 'automerge';
import arc from '@architect/functions';
import handle from '../../../lib/handle';
import tables from '../../../lib/tables';
import auth from '../../../lib/auth';
import { isAuthorized } from '../../../lib/authorization';
import { decode } from '../../../lib/resource';
export const handler = handle((event) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const id = decode((_a = event.pathParameters) === null || _a === void 0 ? void 0 : _a.id);
    const { user } = yield auth(event);
    if (!user) {
        return {
            status: 403,
            body: 'Forbidden',
        };
    }
    if (!event.body) {
        return {
            status: 401,
            body: 'no body',
        };
    }
    const body = event.isBase64Encoded
        ? Buffer.from(event.body, 'base64').toString()
        : event.body;
    const data = yield tables();
    let doc = yield data.syncdoc.get({ id });
    let needsCreate = false;
    if (!doc) {
        doc = {
            id,
            latest: body,
        };
        needsCreate = true;
    }
    else if (!(yield isAuthorized(id, user, 'WRITE'))) {
        return {
            status: 403,
            body: 'Forbidden',
        };
    }
    const before = Automerge.load(doc.latest);
    const remote = Automerge.load(body);
    const after = Automerge.merge(before, remote);
    doc.latest = Automerge.save(after);
    const changes = Automerge.getChanges(before, after);
    if (needsCreate) {
        const resource = parseId(id);
        const newRolePermission = {
            id: `/users/${user.id}/roles/null${id}`,
            resource_type: resource.type,
            resource_uri: id,
            resource_id: resource.id,
            user_id: user.id,
            role_id: 'null',
            given_by_user_id: user.id,
            can_comment: true,
            type: 'ADMIN',
        };
        yield data.permissions.put(newRolePermission);
    }
    if (changes.length > 0) {
        yield data.syncdoc.put(doc);
        // Notify room
        const collabs = yield data.collabs.query({
            IndexName: 'room-index',
            KeyConditionExpression: 'room = :room',
            ExpressionAttributeValues: {
                ':room': id,
            },
        });
        for (const collab of collabs.Items) {
            try {
                yield arc.ws.send({
                    id: collab.conn,
                    payload: { o: 'c', t: id, c: changes },
                });
            }
            catch (err) {
                console.error(err);
            }
        }
    }
    else if (needsCreate) {
        yield data.syncdoc.put(doc);
    }
    return { ok: true };
}));
function parseId(id) {
    if (!id.startsWith('/')) {
        id = '/' + id;
    }
    const parts = id.split('/');
    return {
        type: parts[1],
        id: parts[2],
    };
}
//# sourceMappingURL=index.js.map