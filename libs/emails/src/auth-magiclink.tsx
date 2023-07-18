import { render } from '@react-email/render';
import { LoginEmail } from '@decipad/email-templates';
import { EmailGenerator } from './types';

const authMagiclink: EmailGenerator<{
  url: string;
}> = ({ url }) => ({
  subject: `Log in to Decipad`,
  body: render(<LoginEmail loginLink={url} />),
});
export default authMagiclink;
