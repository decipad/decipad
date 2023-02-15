import { Button } from '@react-email/button';
import { Container } from '@react-email/container';
import { Head } from '@react-email/head';
import { Hr } from '@react-email/hr';
import { Html } from '@react-email/html';
import { Link } from '@react-email/link';
import { Preview } from '@react-email/preview';
import { Section } from '@react-email/section';
import { Text } from '@react-email/text';
import { SVGProps } from 'react';

type GenericInviteProps = {
  resourceType: string;
  resourceName: string;
  resourceUrl: string;

  inviterName: string;
  inviterEmail?: string;
  inviteeName: string;
  inviteeEmail?: string;
};

const serviceName = 'Decipad';

export default function GenericInvite({
  inviterName,
  inviterEmail,
  inviteeName,
  resourceType,
  resourceName,
  resourceUrl,
}: GenericInviteProps) {
  const preview = `Join ${inviterName} on ${serviceName}`;

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Section style={main}>
        <style>
          {`
            @media (prefers-color-scheme: dark) {
              .logo {
                filter: invert(1);
              }

              .button {
                color: #161f2c;
                background-color: #c1fa6b;
              }
            }
          `}
        </style>
        <Container style={container}>
          <Section style={{ marginTop: '32px' }}>
            <Logo height={42} width={42} style={logo} />
          </Section>
          <Text style={h1}>
            Join <strong>{resourceName}</strong> on <strong>Decipad</strong>
          </Text>
          <Text style={text}>Hello {inviteeName},</Text>
          <Text style={text}>
            Your friend,{' '}
            <Inviter inviterEmail={inviterEmail} inviterName={inviterEmail} />{' '}
            has invited you to the <strong>{resourceName}</strong> on{' '}
            <strong>{serviceName}</strong>.
          </Text>
          <Section style={{ textAlign: 'center' }}>
            <Button
              pX={20}
              pY={12}
              style={btn}
              href={resourceUrl}
              className="button"
            >
              View the {resourceType}
            </Button>
          </Section>
          <Text style={text}>
            <br />
            or copy and paste this URL into your browser:{' '}
            <Link
              href={resourceUrl}
              target="_blank"
              style={link}
              rel="noreferrer"
            >
              {resourceUrl}
            </Link>
          </Text>
          <Hr style={hr} />
          <Text style={footer}>
            This invitation was intended for{' '}
            <span style={black}>{inviteeName}</span>. If you were not expecting
            this invitation, you can ignore this email.
          </Text>
        </Container>
      </Section>
    </Html>
  );
}

const Logo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 135.8752 135.8809"
      {...props}
    >
      <title>Decipad Logo</title>
      <g>
        <path d="M106.76,24.266H87.345a4.8512,4.8512,0,0,1-4.8508-4.8509V4.8509A4.8513,4.8513,0,0,0,77.6432,0H63.0848a4.8513,4.8513,0,0,0-4.8509,4.8509V19.4151a4.8513,4.8513,0,0,0,4.8509,4.8509H77.6432a4.8513,4.8513,0,0,1,4.851,4.8509V48.5321a4.8512,4.8512,0,0,0,4.8508,4.8508H106.76a4.8512,4.8512,0,0,0,4.8509-4.8508V29.1169A4.8513,4.8513,0,0,0,106.76,24.266Z"></path>
        <path d="M111.6092,106.7621V87.3469a4.8512,4.8512,0,0,1,4.8509-4.8508h14.5643a4.8513,4.8513,0,0,0,4.8508-4.851V63.0867a4.8512,4.8512,0,0,0-4.8508-4.8509H116.46a4.8513,4.8513,0,0,0-4.8509,4.8509V77.6451a4.8513,4.8513,0,0,1-4.8509,4.851H87.3431a4.8512,4.8512,0,0,0-4.8508,4.8508v19.4152a4.8512,4.8512,0,0,0,4.8508,4.8509h19.4152A4.8513,4.8513,0,0,0,111.6092,106.7621Z"></path>
        <path d="M29.115,111.6149H48.53a4.8512,4.8512,0,0,1,4.8507,4.8508V131.03a4.8513,4.8513,0,0,0,4.851,4.8509H72.79a4.8513,4.8513,0,0,0,4.851-4.8509V116.4657a4.8513,4.8513,0,0,0-4.851-4.8508H58.232a4.8513,4.8513,0,0,1-4.851-4.8509V87.3488A4.8512,4.8512,0,0,0,48.53,82.498H29.115a4.8512,4.8512,0,0,0-4.8509,4.8508V106.764A4.8513,4.8513,0,0,0,29.115,111.6149Z"></path>
        <path d="M24.266,29.1188V48.534a4.8512,4.8512,0,0,1-4.8509,4.8508H4.8509A4.8513,4.8513,0,0,0,0,58.2358V72.7942a4.8513,4.8513,0,0,0,4.8509,4.8509H19.4151a4.8513,4.8513,0,0,0,4.8509-4.8509V58.2358a4.8513,4.8513,0,0,1,4.8509-4.851H48.5321a4.8512,4.8512,0,0,0,4.8508-4.8508V29.1188a4.8512,4.8512,0,0,0-4.8508-4.8509H29.1169A4.8513,4.8513,0,0,0,24.266,29.1188Z"></path>
      </g>
    </svg>
  );
};

const Inviter: React.FC<{ inviterName?: string; inviterEmail?: string }> = ({
  inviterName,
  inviterEmail,
}) => {
  const inviterHasRealName = inviterName !== inviterEmail;

  const inviterEmailEl = (
    <Link href={`mailto:${inviterEmail}`} style={link}>
      {inviterEmail}
    </Link>
  );

  if (!inviterHasRealName) {
    return inviterEmailEl;
  }

  return (
    <>
      <strong>{inviterName}</strong> ({inviterEmail && inviterEmailEl})
    </>
  );
};

const main: React.CSSProperties = {
  backgroundColor: '#f5f7Fa',
  margin: '0 auto',
  padding: 0,
};

const container = {
  backgroundColor: '#fff',
  borderRadius: '24px',
  margin: '40px auto',
  padding: '20px',
  width: '465px',
};

const logo: React.CSSProperties = {
  display: 'block',
  margin: '0 auto',
};

const h1 = {
  color: '#000',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '24px',
  fontWeight: 'normal',
  textAlign: 'center' as const,
  margin: '30px 0',
  padding: '0',
};

const link: React.CSSProperties = {
  color: '#067df7',
  textDecoration: 'none',
  wordWrap: 'break-word',
};

const text = {
  color: '#323B49',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '14px',
  lineHeight: '24px',
};

const black = {
  color: 'black',
};

const btn = {
  backgroundColor: '#c1fa6b',
  borderRadius: '6px',
  color: '#161f2c',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '16px',
  fontWeight: 500,
  lineHeight: '40px',
  textDecoration: 'none',
  textAlign: 'center' as const,
};

const hr = {
  border: 'none',
  borderTop: '1px solid #eaeaea',
  margin: '26px 0',
  width: '100%',
};

const footer = {
  color: '#666666',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '12px',
  lineHeight: '24px',
};
