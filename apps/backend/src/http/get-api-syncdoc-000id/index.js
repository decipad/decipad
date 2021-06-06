import { __awaiter } from "tslib";
import handle from '../../../lib/handle';
import tables from '../../../lib/tables';
import auth from '../../../lib/auth';
import { isAuthorized } from '../../../lib/authorization';
import { decode } from '../../../lib/resource';
exports.handler = handle((event) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { user } = yield auth(event);
    const id = decode((_a = event.pathParameters) === null || _a === void 0 ? void 0 : _a.id);
    if (!user || !(yield isAuthorized(id, user, 'WRITE'))) {
        return {
            status: 403,
            body: 'Forbidden',
        };
    }
    const data = yield tables();
    let doc = yield data.syncdoc.get({ id });
    if (!doc) {
        return null;
    }
    return doc.latest;
}));
//# sourceMappingURL=index.js.map