import { render } from '@react-email/render';
import { VerifyEmail } from '@decipad/email-templates';
import { EmailGenerator } from './types';

const authMagiclinkFirst: EmailGenerator<{
  url: string;
}> = ({ url }) => ({
  subject: `Decipad - Verify your email`,
  body: render(<VerifyEmail loginLink={url} />),
});
export default authMagiclinkFirst;
