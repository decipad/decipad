import { __awaiter } from "tslib";
import assert from 'assert';
import NextAuthJWT from 'next-auth/jwt';
import tables from '../../../lib/tables';
import handle from '../../../lib/handle';
import jwtConf from '../../../lib/auth-flow/jwt';
const isSecureCookie = process.env.NEXTAUTH_URL && process.env.NEXTAUTH_URL.startsWith('https:');
const tokenCookieName = isSecureCookie
    ? '__Secure-next-auth.session-token'
    : 'next-auth.session-token';
export const handler = handle((event) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (!((_a = event.pathParameters) === null || _a === void 0 ? void 0 : _a.userkeyvalidationid)) {
        return {
            statusCode: 401
        };
    }
    const data = yield tables();
    const validation = yield data.userkeyvalidations.get({
        id: event.pathParameters.userkeyvalidationid,
    });
    if (!validation) {
        return {
            statusCode: 404,
            body: 'Validation not found',
        };
    }
    const key = yield data.userkeys.get({ id: validation.userkey_id });
    if (!key) {
        return {
            statusCode: 404,
            body: 'User key not found',
        };
    }
    key.validated_at = Date.now();
    yield data.userkeys.put(key);
    yield data.userkeyvalidations.delete({ id: validation.id });
    const user = yield data.users.get({ id: key.user_id });
    if (!user) {
        return {
            statusCode: 404,
            body: 'User not found',
        };
    }
    assert(user.secret, 'use has a secret');
    const token = yield NextAuthJWT.encode(Object.assign(Object.assign({}, jwtConf), { token: { accessToken: user.secret } }));
    let cookie = `${tokenCookieName}=${token}`;
    cookie += `; HttpOnly; Path=/; Max-Age=${jwtConf.maxAge}; SameSite=Strict`;
    if (isSecureCookie) {
        cookie += '; Secure';
    }
    if (((_b = event.queryStringParameters) === null || _b === void 0 ? void 0 : _b.redirect) === 'false') {
        return {
            statusCode: 201,
            headers: {
                'Set-Cookie': cookie,
            },
        };
    }
    return {
        statusCode: 302,
        headers: {
            Location: '/',
            'Set-Cookie': cookie,
        },
    };
}));
//# sourceMappingURL=index.js.map