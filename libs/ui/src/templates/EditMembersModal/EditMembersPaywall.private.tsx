import styled from '@emotion/styled';
import { ClosableModal } from '../../organisms';
import { cssVar, p14Bold, p14Regular, p24Medium } from '../../primitives';
import { Button } from '../../atoms';

type EditMembersPaywallProps = {
  closeHref: string;
  paymentHref: string;
};

export const EditMembersPaywall: React.FC<EditMembersPaywallProps> = ({
  closeHref,
  paymentHref,
}) => {
  return (
    <ClosableModal noHeader closeAction={closeHref}>
      <Centered>
        <Section>
          <Heading>Upgrade to Pro</Heading>
          <Paragraph>$15 per seat per month</Paragraph>
        </Section>

        <Section>
          <SubHeading>Modeling Features</SubHeading>
          <List>
            <li>Natural language formulas</li>
            <li>Tables & Pivot Tables</li>
            <li>Widgets, Charts and Data Visualizations</li>
            <li>Unit Conversions</li>
            <li>Dimensions</li>
          </List>
        </Section>

        <Section>
          <SubHeading>Data Integrations</SubHeading>
          <List>
            <li>CSV Uploads: up to 300k cells</li>
            <li>Media Uploads: Unlimited</li>
            <li>Live Connections: 500 queries / month</li>
          </List>
        </Section>

        <Section>
          <SubHeading>Collaboration</SubHeading>
          <List>
            <li>Everything in Starter</li>
            <li>Shared Workspace: Unlimited seats</li>
            <li>Guest Collaborators: 10x per notebook</li>
          </List>
        </Section>

        <Button type="primary" href={paymentHref}>
          Upgrade to Pro
        </Button>
      </Centered>
    </ClosableModal>
  );
};

const Centered = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexDirection: 'column',
  gap: '16px',

  '> *': {
    width: '16.5rem',
  },
});

const Section = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexDirection: 'column',
  gap: '4px',
});

const Heading = styled.h3(p24Medium, {
  letterSpacing: '-0.03em',
  color: cssVar('spoilerColor'),
});

const SubHeading = styled.h4(p14Bold, {
  color: cssVar('normalTextColor'),
});

const Paragraph = styled.p(p14Regular, {
  color: cssVar('normalTextColor'),
});

const List = styled.ul(p14Regular, {
  alignSelf: 'flex-start',
  color: cssVar('normalTextColor'),
  listStyle: 'inside',

  '> li::marker': {
    content: '"• "',
  },
});
