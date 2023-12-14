import { isFlagEnabled } from '@decipad/feature-flags';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { Deci } from '../../icons';
import {
  componentCssVars,
  cssVar,
  p14Medium,
  p32Medium,
} from '../../primitives';
import { RainbowText } from '../../styles/card';
import { WorkspaceHeroHeader } from './WorkspaceHeroHeader.private';

type WorkspaceHeroProps = {
  name: string;
  isPremium: boolean;
  membersCount: number;
  membersHref?: string;
  creditsLeft?: number;
  onCreateNotebook?: () => void;
};

export const WorkspaceHero: React.FC<WorkspaceHeroProps> = ({
  name,
  isPremium,
  membersCount,
  membersHref,
  creditsLeft,
  onCreateNotebook,
}) => {
  const plan = isPremium ? (
    <span css={RainbowText}>Pro Plan</span>
  ) : (
    'Free plan'
  );
  const members = <MembersCounter number={membersCount} />;

  const credits = isFlagEnabled('RESOURCE_USAGE_COUNT') && (
    <span>
      <CreditsLabel>Credits</CreditsLabel>
      <CreditsLeft noCreditsLeft={creditsLeft === 0}>{creditsLeft}</CreditsLeft>
      <button css={addMoreCreditsButton}>Add more</button>
    </span>
  );

  return (
    <Container>
      <WorkspaceHeroHeader
        membersHref={membersHref}
        onCreateNotebook={onCreateNotebook}
      />

      <DeciLogo children={<Deci />} />
      <div data-testid="workspace-hero-title">
        <Title>
          Welcome to
          <br />
          {name}
        </Title>
      </div>

      <StatusLine>
        {members} • {plan} • {credits}
      </StatusLine>
    </Container>
  );
};

const MembersCounter: React.FC<{ number: number }> = ({ number }) =>
  number === 1 ? <>{number} member</> : <>{number} members</>;

const addMoreCreditsButton = css({
  borderRadius: '4px',
  padding: '4px',
  backgroundColor: componentCssVars('ButtonTertiaryAltDefaultBackground'),
  color: componentCssVars('ButtonTertiaryAltDefaultText'),
});

const Container = styled.div({
  padding: '14px 16px 64px 42px',
  backgroundColor: cssVar('backgroundSubdued'),
  borderBottom: `1px solid ${cssVar('borderSubdued')}`,
});

const DeciLogo = styled.div({
  height: '36px',
  width: '36px',
  marginTop: '42px',
  marginBottom: '24px',
});

const Title = styled.h2(p32Medium, {
  color: cssVar('textHeavy'),
  lineHeight: 1.1,
});

const StatusLine = styled.div(p14Medium, {
  marginTop: '8px',
  color: cssVar('textSubdued'),
});

const CreditsLabel = styled.p({
  display: 'inline',
  color: cssVar('textDisabled'),
});

const CreditsLeft = styled.p<{ noCreditsLeft: boolean }>((props) => ({
  display: 'inline',
  marginLeft: '6px',
  marginRight: '6px',
  padding: '2px 4px',
  borderRadius: '4px',
  backgroundColor: props.noCreditsLeft
    ? componentCssVars('ErrorBlockError')
    : componentCssVars('ButtonTertiaryAltDefaultBackground'),
  color: componentCssVars('ButtonTertiaryAltDefaultText'),
}));
