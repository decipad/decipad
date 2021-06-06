import { __awaiter } from "tslib";
import Auth from '../../../lib//auth-flow';
const auth = Auth();
export const handler = (req) => __awaiter(void 0, void 0, void 0, function* () {
    return yield auth(req);
});
//# sourceMappingURL=index.js.map