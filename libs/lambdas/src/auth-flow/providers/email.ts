import arc from '@architect/functions';
import Email from 'next-auth/providers/email';

type EmailVerificationRequest = {
  identifier: string;
  url: string;
  token: string;
  // baseUrl: string;
};

export default function EmailProvider() {
  return Email({
    server: 'mail.decipad.com',
    from: 'info@decipad.com',
    sendVerificationRequest,
  });
}

async function sendVerificationRequest(
  verificationRequest: EmailVerificationRequest
) {
  const { identifier: email, url, token } = verificationRequest;

  if (process.env.ARC_ENV !== 'production') {
    console.log('validation link:');
    console.log(url);
  }

  await arc.queues.publish({
    name: `sendemail`,
    payload: {
      template: 'auth-magiclink',
      email,
      url,
      token,
    },
  });
}
