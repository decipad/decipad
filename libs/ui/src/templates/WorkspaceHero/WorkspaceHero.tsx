import styled from '@emotion/styled';
import { Deci } from '../../icons';
import { cssVar, p14Medium, p32Medium } from '../../primitives';
import { RainbowText } from '../../styles/card';
import { WorkspaceHeroHeader } from './WorkspaceHeroHeader.private';
import { useToast } from '@decipad/toast';

type WorkspaceHeroProps = {
  name: string;
  isPremium: boolean;
  membersCount: number;
  membersHref?: string;
  onCreateNotebook?: () => void;
};

export const WorkspaceHero: React.FC<WorkspaceHeroProps> = ({
  name,
  isPremium,
  membersCount,
  membersHref,
  onCreateNotebook,
}) => {
  const toast = useToast();
  const plan = isPremium ? (
    <span css={RainbowText}>Pro Plan</span>
  ) : (
    'Free plan'
  );
  const members = <MembersCounter number={membersCount} />;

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

        <button
          onClick={() =>
            toast.error(
              <div css={{ textWrap: 'nowrap' }}>
                This is an error toast. Very Error toast Very Error toast Very
                Error toast Very Error toast Very Error toast
              </div>,
              { autoDismiss: false }
            )
          }
        >
          Error Toast
        </button>
        <button
          onClick={() =>
            toast.success('This is a success toast', { autoDismiss: false })
          }
        >
          Toast Success
        </button>
        <button
          onClick={() =>
            toast.warning('This is a warning toast', { autoDismiss: false })
          }
        >
          Toast Warning
        </button>
        <button
          onClick={() =>
            toast.info('This is an info toast', { autoDismiss: false })
          }
        >
          Toast Info
        </button>
        <button
          onClick={() =>
            toast('This is a default toast', 'soft-warning', {
              autoDismiss: false,
            })
          }
        >
          Toast Default
        </button>
      </div>

      <StatusLine>
        {members} • {plan}
      </StatusLine>
    </Container>
  );
};

const MembersCounter: React.FC<{ number: number }> = ({ number }) =>
  number === 1 ? <>{number} member</> : <>{number} members</>;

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
