import { __awaiter } from "tslib";
import tables from '../../../lib/tables';
export const handler = function ws(event) {
    return __awaiter(this, void 0, void 0, function* () {
        const data = yield tables();
        const collabs = yield data.collabs.query({
            IndexName: 'conn-index',
            KeyConditionExpression: 'conn = :conn',
            ExpressionAttributeValues: {
                ':conn': event.requestContext.connectionId,
            },
        });
        for (const collab of collabs.Items) {
            yield data.collabs.delete({ id: collab.id });
        }
        yield data.connections.delete({
            id: event.requestContext.connectionId,
        });
        const subscriptions = yield data.subscriptions.query({
            IndexName: 'byConnection',
            KeyConditionExpression: 'connection_id = :connection_id',
            ExpressionAttributeValues: {
                ':connection_id': event.requestContext.connectionId,
            },
        });
        for (const subscription of subscriptions.Items) {
            yield data.subscriptions.delete({ id: subscription.id });
            console.log('removed 1 subscription for %s for user %s', subscription.gqltype, subscription.user_id);
        }
        return { statusCode: 200 };
    });
};
//# sourceMappingURL=index.js.map