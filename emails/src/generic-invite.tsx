import { Body } from '@react-email/body';
import { Button } from '@react-email/button';
import { Font } from '@react-email/font';
import { Head } from '@react-email/head';
import { Hr } from '@react-email/hr';
import { Heading } from '@react-email/heading';
import { Html } from '@react-email/html';
import { Img } from '@react-email/img';
import { Link } from '@react-email/link';
import { Preview } from '@react-email/preview';
import { Text } from '@react-email/text';

import React from 'react';

type GenericInviteProps = {
  resourceType: string;
  resourceName: string;
  resourceUrl: string;

  inviterName: string;
  inviterEmail?: string;
  inviteeName: string;
  inviteeEmail?: string;
};

export default function GenericInvite({
  inviterName,
  inviterEmail,
  inviteeName,
  resourceType,
  resourceName,
  resourceUrl,
}: GenericInviteProps) {
  const preview = `Join your team on Decipad`;

  return (
    <Html>
      <Head>
        <style type="text/css">
          @import
          url(https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap);
        </style>
        <Font
          fontFamily="Inter"
          fallbackFontFamily="Helvetica"
          webFont={{
            url: 'https://github.com/rsms/inter/raw/master/docs/font-files/Inter-Regular.woff2',
            format: 'woff2',
          }}
          fontWeight={400}
          fontStyle="normal"
        />
        <Font
          fontFamily="Inter"
          fallbackFontFamily="Helvetica"
          webFont={{
            url: 'https://github.com/rsms/inter/raw/master/docs/font-files/Bold.woff2',
            format: 'woff2',
          }}
          fontWeight={600}
          fontStyle="bold"
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Img
          src={`https://user-images.githubusercontent.com/12210180/251700875-656a507b-4b2a-4d03-b947-34f44d71e926.png`}
          width="56"
          height="56"
          alt="Decipad's Logo"
        />
        <Heading style={h1}>Join your team on Decipad</Heading>
        <Text style={paragraph}>
          Hello{inviteeName ? ' ' + inviteeName : ''}, <br />
          <Inviter inviterEmail={inviterEmail} inviterName={inviterName} /> has
          invited you to join {resourceName} on Decipad.
        </Text>
        <Button
          pX={16}
          pY={10}
          style={button}
          href={resourceUrl}
          className="button"
        >
          {resourceType == 'Notebook'
            ? 'View the Notebook'
            : 'Join the Workspace'}
        </Button>

        <Text style={linkParagraph}>Alternatively, you can use this link:</Text>
        <code style={code}>
          <Link
            href={resourceUrl}
            target="_blank"
            style={link}
            rel="noreferrer"
          >
            {resourceUrl}
          </Link>
        </code>
        <Text style={linkParagraph}>
          If you weren't expecting this invite, you can safely ignore this
          email.
        </Text>

        <Hr style={hr} />
        <Heading style={h2}>Decipad</Heading>
        <Text style={footer}>
          Interactive notebook that helps everyone tell stories using data.
        </Text>
      </Body>
    </Html>
  );
}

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
      {inviterName} ({inviterEmail && inviterEmailEl})
    </>
  );
};

const main = {
  fontFamily: "'Inter', Helvetica, Arial, sans-serif",
  margin: '0 auto',
  color: '#161F2C',
  backgroundColor: '#ffffff',
  paddingTop: '64px',
  paddingBottom: '64px',
  paddingRight: '24px',
  paddingLeft: '24px',
  maxWidth: '480px',
};
const h1 = {
  fontFamily: "'Inter', Helvetica, Arial, sans-serif",
  fontSize: '32px',
  lineHeight: '44px',
  marginBottom: '32px',
  fontWeight: 'bold',
};

const h2 = {
  fontSize: '20px',
  lineHeight: '28px',
  marginBottom: '8px',
  fontWeight: 'bold',
  marginTop: '0',
};

const link: React.CSSProperties = {
  color: '#3266F5',
  maxWidth: '480px',
  wordWrap: 'break-word',
  wordBreak: 'break-all',
};

const paragraph = {
  fontFamily: "'Inter', Helvetica, Arial, sans-serif",
  fontSize: '16px',
  marginBottom: '16px',
  marginTop: '0',
};

const linkParagraph = {
  fontSize: '16px',
  margin: '8px 0',
};

const footer = {
  fontSize: '14px',
  marginBottom: '8px',
  marginTop: '0',
};

const code = {
  display: 'inline-block',
  padding: '16px',
  backgroundColor: '#F5F7FA',
  borderRadius: '10px',
  width: '90.5%',
  maxWidth: '480px',
  fontSize: '14px',
};

const button = {
  backgroundColor: '#CDFB89',
  borderRadius: '10px',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  color: '#161F2C',
  lineHeight: '24px',
  padding: '10px 16px',
  marginBottom: '16px',
};

const hr = {
  borderColor: '#E5E9F0',
  margin: '24px 0',
};
