import { __awaiter } from "tslib";
import NextAuthJWT from 'next-auth/jwt';
import auth from '../../../lib/auth';
import handle from '../../../lib/handle';
import jwtConf from '../../../lib/auth-flow/jwt';
const purposes = {
    pubsub: {
        maxAge: 5 * 60, // 5 minutes
    },
};
export const handler = handle((event) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { user, secret } = yield auth(event);
    if (user && ((_a = event.queryStringParameters) === null || _a === void 0 ? void 0 : _a.for)) {
        const purposeName = event.queryStringParameters.for;
        const purpose = purposes[purposeName];
        if (!purpose) {
            return {
                statusCode: 406,
                body: 'No such purpose',
            };
        }
        return yield generateToken(secret, purpose);
    }
    else {
        return {
            statusCode: 403,
        };
    }
}));
function generateToken(secret, options) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield NextAuthJWT.encode(Object.assign(Object.assign(Object.assign({}, jwtConf), { token: { accessToken: secret } }), options));
    });
}
//# sourceMappingURL=index.js.map