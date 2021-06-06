import { __awaiter } from "tslib";
import arc from '@architect/functions';
import Automerge from 'automerge';
import handle from '../../../lib/handle';
import tables from '../../../lib/tables';
import auth from '../../../lib/auth';
import { isAuthorized } from '../../../lib/authorization';
import { decode } from '../../../lib/resource';
export const handler = handle((event) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const id = decode((_a = event.pathParameters) === null || _a === void 0 ? void 0 : _a.id);
    const { user } = yield auth(event);
    if (!user || !(yield isAuthorized(id, user, 'WRITE'))) {
        return {
            status: 403,
            body: 'Forbidden',
        };
    }
    const data = yield tables();
    let doc = yield data.syncdoc.get({ id });
    if (!doc) {
        return {
            statusCode: 404,
        };
    }
    const before = Automerge.load(doc.latest);
    if (!event.body) {
        return {
            statusCode: 401,
            body: 'Need some changes',
        };
    }
    const body = event.isBase64Encoded
        ? Buffer.from(event.body, 'base64').toString()
        : event.body;
    const changes = JSON.parse(body);
    if (changes.length > 0) {
        const after = Automerge.applyChanges(before, changes);
        doc.latest = Automerge.save(after);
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
    return { ok: true };
}));
//# sourceMappingURL=index.js.map