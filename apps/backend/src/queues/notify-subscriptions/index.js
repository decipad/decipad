import { __awaiter } from "tslib";
import arc from '@architect/functions';
import tables from '../../../lib/tables';
import handle from '../../../lib/queues/handler';
const inTesting = !!process.env.JEST_WORKER_ID;
export const handler = handle(notifySubscriptions);
function notifySubscriptions(args) {
    return __awaiter(this, void 0, void 0, function* () {
        const { userIds, type, changes } = args;
        const data = yield tables();
        for (const userId of userIds) {
            const subscriptions = (yield data.subscriptions.query({
                IndexName: 'byUserAndType',
                KeyConditionExpression: 'user_id = :user_id and gqltype = :gqltype',
                ExpressionAttributeValues: {
                    ':user_id': userId,
                    ':gqltype': type,
                },
            })).Items;
            if (subscriptions.length === 0) {
                return;
            }
            for (const sub of subscriptions) {
                const filter = sub.filter && JSON.parse(sub.filter);
                let sendChanges = changes;
                if (filter) {
                    sendChanges = applyFilter(sendChanges, filter);
                }
                if (emptyChanges(sendChanges)) {
                    continue;
                }
                const payload = {
                    data: {
                        [sub.gqltype]: sendChanges,
                    },
                };
                yield arc.ws.send({
                    id: sub.connection_id,
                    payload: { id: sub.id, type: 'next', payload },
                });
                if (process.env.NODE_ENV !== 'production' && !inTesting) {
                    yield arc.ws.send({
                        id: sub.connection_id,
                        payload: { id: sub.id, type: 'data', payload },
                    });
                }
            }
        }
    });
}
function applyFilter(changes, filterObject) {
    const filter = passesFilter(filterObject);
    return {
        added: changes.added.filter(filter),
        updated: changes.updated.filter(filter),
        removed: changes.removed,
    };
}
function passesFilter(filterObject) {
    return (o) => {
        for (const [key, value] of Object.entries(filterObject)) {
            if (o[key] !== value) {
                return false;
            }
        }
        return true;
    };
}
function emptyChanges(changes) {
    return (changes.added.length === 0 &&
        changes.updated.length === 0 &&
        changes.removed.length === 0);
}
//# sourceMappingURL=index.js.map