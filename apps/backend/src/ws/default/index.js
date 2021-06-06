import { __awaiter, __rest } from "tslib";
import arc from '@architect/functions';
import { nanoid } from 'nanoid';
import { makeServer } from 'graphql-ws';
import tables from '../../../lib/tables';
import { isAuthorized } from '../../../lib/authorization';
import createSchema from '../../../lib/graphql/schema';
import graphqlResolvers from '../../../lib/graphql/resolvers';
export const handler = function ws(event) {
    return __awaiter(this, void 0, void 0, function* () {
        const connId = event.requestContext.connectionId;
        if (!event.body) {
            return {
                statusCode: 401,
                body: 'need a body',
            };
        }
        const message = JSON.parse(event.body);
        if (message.type) {
            // this is a graphql message
            const ret = yield handleGraphql(connId, event.body);
            return ret || {
                statusCode: 200,
            };
        }
        // this is an internal message
        const [op, args] = message;
        return yield handleCollab(connId, op, args);
    });
};
function handleGraphql(connId, message) {
    return __awaiter(this, void 0, void 0, function* () {
        const data = yield tables();
        const connection = yield data.connections.get({
            id: connId,
        });
        if (!connection) {
            return { statusCode: 403 };
        }
        const user = yield data.users.get({ id: connection.user_id });
        if (!user) {
            return { statusCode: 403 };
        }
        const schema = createSchema();
        const context = createContext(user, connId);
        const roots = graphqlResolvers;
        const server = makeServer({
            schema,
            context,
            roots,
        });
        return new Promise((resolve, reject) => {
            const websocket = makeWebsocket();
            server.opened(websocket, context);
            let timeout = setTimeout(() => resolve(), 5000);
            const reply = (r) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => resolve(r), 2000);
            };
            function makeWebsocket() {
                return {
                    protocol: 'graphql-transport-ws',
                    send(message) {
                        return __awaiter(this, void 0, void 0, function* () {
                            const m = JSON.parse(message);
                            if (m.type === 'complete') {
                                // ignore complete messages, as pub-sub is longer-lived
                                //   than the current process.
                                return;
                            }
                            if (m.type === 'connection_ack') {
                                if (connection.gqlstate !== 'acknowledged') {
                                    connection.gqlstate = 'acknowledged';
                                    yield data.connections.put(connection);
                                    yield arc.ws.send({
                                        id: connId,
                                        payload: m,
                                    });
                                }
                            }
                            else {
                                yield arc.ws.send({
                                    id: connId,
                                    payload: m,
                                });
                                if (m.type === 'next') {
                                    const m2 = Object.assign(Object.assign({}, m), { type: 'data' });
                                    yield arc.ws.send({
                                        id: connId,
                                        payload: m2,
                                    });
                                }
                            }
                            reply();
                        });
                    },
                    close(code, reason) {
                        return __awaiter(this, void 0, void 0, function* () {
                            console.error('graphql server asked to close websocket because', code, reason);
                            reject();
                        });
                    },
                    onMessage(cb) {
                        return __awaiter(this, void 0, void 0, function* () {
                            try {
                                const m = JSON.parse(message);
                                if (m.type !== 'connection_init') {
                                    if (connection.gqlstate !== 'acknowledged') {
                                        connection.gqlstate = 'acknowledged';
                                        yield data.connections.put(connection);
                                    }
                                    // Sending connection init because already acknowledged.
                                    // We have to set the server into the same state
                                    //   as it was after receiving the connection_init message.
                                    const m3 = JSON.stringify({ type: 'connection_init', payload: {} });
                                    yield cb(m3);
                                }
                                if (m.type === 'start') {
                                    // this is a legacy message type.
                                    // let's try to fix this
                                    m.type = 'subscribe';
                                    message = JSON.stringify(m);
                                }
                                cb(message);
                            }
                            catch (err) {
                                console.error(err);
                                reject(err);
                            }
                        });
                    },
                };
            }
        });
    });
}
function createContext(user, connectionId) {
    const { secret: _ } = user, userWithoutSecret = __rest(user, ["secret"]);
    return (_conn, message) => {
        return { user: userWithoutSecret, subscriptionId: message.id, connectionId };
    };
}
function handleCollab(connId, op, args) {
    return __awaiter(this, void 0, void 0, function* () {
        const data = yield tables();
        const connection = yield data.connections.get({
            id: connId,
        });
        if (!connection) {
            return { statusCode: 403 };
        }
        const topic = args;
        if (!(yield isAuthorized(topic, { id: connection.user_id }))) {
            // The user is not autorized, but don't close the connection
            // He won't be able to fetch the resource through HTTP anyway
            return { statusCode: 200 };
        }
        switch (op) {
            case 'subscribe':
                {
                    yield data.collabs.put({
                        id: nanoid(),
                        room: topic,
                        user_id: connection.user_id,
                        conn: connId,
                    });
                    yield arc.ws.send({
                        id: connId,
                        payload: { o: 's', t: topic },
                    });
                }
                break;
            case 'unsubscribe':
                {
                    const collabs = yield data.collabs.query({
                        IndexName: 'conn-index',
                        KeyConditionExpression: 'conn = :conn',
                        ExpressionAttributeValues: {
                            ':conn': connId,
                        },
                    });
                    for (const collab of collabs.Items) {
                        if (collab.room === topic) {
                            yield data.collabs.delete({ id: collab.id });
                        }
                    }
                    yield arc.ws.send({
                        id: connId,
                        payload: { o: 'u', t: topic },
                    });
                }
                break;
            default:
                console.error(`Unknown operation ${op}`);
                return { statusCode: 400 };
        }
        return { statusCode: 200 };
    });
}
//# sourceMappingURL=index.js.map