// eslint-disable-next-line import/no-extraneous-dependencies
import { SESv2 } from '@aws-sdk/client-sesv2';
import { email as emailConfig } from '@decipad/config';

const { ses: sesConfig, senderEmailAddress } = emailConfig();

type SendEmailParams = {
  to: string;
  body: string;
  subject: string;
};

const serviceOptions = {
  ...sesConfig,
  apiVersion: '2019-09-27',
};

const service = new SESv2(serviceOptions);

export async function sendEmail({
  to,
  body,
  subject,
}: SendEmailParams): Promise<void> {
  const params = {
    Content: {
      Simple: {
        Body: {
          Html: {
            Data: body,
            Charset: 'UTF-8',
          },
        },
        Subject: {
          Data: subject,
          Charset: 'UTF-8',
        },
      },
    },
    Destination: {
      ToAddresses: [to],
    },
    FromEmailAddress: senderEmailAddress,
    ReplyToAddresses: [senderEmailAddress],
    FeedbackForwardingEmailAddress: senderEmailAddress,
  };

  await service.sendEmail(params);
}
