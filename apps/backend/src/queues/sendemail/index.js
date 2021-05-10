const arc = require('@architect/functions');
const templates = require('@architect/shared/email-templates');
const sendEmail = require('@architect/shared/services/send-email');

exports.handler = arc.queues.subscribe(handler);

async function handler({ template: templateName, ...params }) {
  console.log('SEND EMAIL:', { template: templateName, ...params });
  const template = templates[templateName];
  if (!template) {
    throw new Error(`Could not find template with name ${templateName}`);
  }

  const { subject, body } = template(params);

  await sendEmail({
    to: params.email || params.to.email,
    body,
    subject,
  });

  return;
}
