import { __awaiter } from "tslib";
import tables from '../../../lib/tables';
import auth from '../../../lib/auth';
export const handler = function ws(event) {
    return __awaiter(this, void 0, void 0, function* () {
        const { user, token, gotFromSecProtocolHeader } = yield auth(event);
        if (!user) {
            return {
                statusCode: 403,
            };
        }
        const data = yield tables();
        yield data.connections.put({
            id: event.requestContext.connectionId,
            user_id: user.id,
        });
        const wsProtocol = gotFromSecProtocolHeader
            ? token
            : event.headers['sec-websocket-protocol'] ||
                event.headers['Sec-WebSocket-Protocol'];
        const reply = {
            statusCode: 200,
            headers: {
                'Sec-WebSocket-Protocol': wsProtocol,
            },
        };
        return reply;
    });
};
//# sourceMappingURL=index.js.map