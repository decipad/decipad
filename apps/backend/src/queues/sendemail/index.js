import { __awaiter, __rest } from "tslib";
import templates from '../../../lib/email-templates';
import sendEmail from '../../../lib/services/send-email';
import handle from '../../../lib/queues/handler';
export const handler = handle(handleSendEmail);
const inTesting = !!process.env.JEST_WORKER_ID;
function handleSendEmail(_a) {
    var { template: templateName } = _a, params = __rest(_a, ["template"]);
    return __awaiter(this, void 0, void 0, function* () {
        if (inTesting) {
            return;
        }
        const template = templates[templateName];
        if (!template) {
            throw new Error(`Could not find template with name ${templateName}`);
        }
        const { subject, body } = template(params);
        yield sendEmail({
            to: params.email || params.to.email,
            body,
            subject,
        });
        return;
    });
}
//# sourceMappingURL=index.js.map