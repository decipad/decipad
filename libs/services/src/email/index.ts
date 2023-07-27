// eslint-disable-next-line import/no-extraneous-dependencies
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { email as emailConfig } from '@decipad/backend-config';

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

const service = new SESClient(serviceOptions);

export async function sendEmail({
  to,
  body,
  subject,
}: SendEmailParams): Promise<void> {
  await service.send(
    new SendEmailCommand({
      Message: {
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
      Destination: {
        ToAddresses: [to],
      },
      Source: senderEmailAddress,
      ReplyToAddresses: [senderEmailAddress],
    })
  );
}
